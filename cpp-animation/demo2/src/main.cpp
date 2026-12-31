#include <iostream>
#include <vector>
#include <cmath>
#include <cstdint>
#include <string>
#include <fstream>
#include <algorithm>
#include <cstring>

namespace {

constexpr int WIDTH = 720;
constexpr int HEIGHT = 1280;
constexpr int FPS = 30;
constexpr int TOTAL_SECONDS = 75;
constexpr int TOTAL_FRAMES = FPS * TOTAL_SECONDS; // 2250
constexpr int SAMPLE_RATE = 44100;
constexpr float PI = 3.14159265358979323846f;
constexpr float TWO_PI = 6.28318530717958647692f;

inline float clamp(float v, float mn, float mx) {
    return (v < mn) ? mn : ((v > mx) ? mx : v);
}

inline float lerp(float a, float b, float t) {
    return a + (b - a) * t;
}

inline float smoothstep(float edge0, float edge1, float x) {
    float t = clamp((x - edge0) / (edge1 - edge0), 0.0f, 1.0f);
    return t * t * (3.0f - 2.0f * t);
}

struct Vec2 {
    float x = 0.0f, y = 0.0f;
    Vec2() = default;
    Vec2(float x_, float y_) : x(x_), y(y_) {}
    Vec2 operator+(const Vec2& o) const { return Vec2(x + o.x, y + o.y); }
    Vec2 operator-(const Vec2& o) const { return Vec2(x - o.x, y - o.y); }
    Vec2 operator*(float s) const { return Vec2(x * s, y * s); }
    float length() const { return std::sqrt(x * x + y * y); }
};

struct Color {
    float r = 0.0f, g = 0.0f, b = 0.0f;
    Color() = default;
    Color(float r_, float g_, float b_) : r(r_), g(g_), b(b_) {}
    Color operator+(const Color& o) const { return Color(r + o.r, g + o.g, b + o.b); }
    Color operator*(float s) const { return Color(r * s, g * s, b * s); }
    Color operator*(const Color& o) const { return Color(r * o.r, g * o.g, b * o.b); }
};

uint32_t fast_rand(uint32_t& state) {
    state ^= state << 13;
    state ^= state >> 17;
    state ^= state << 5;
    return state;
}

float rand_float(uint32_t& state) {
    return (fast_rand(state) & 0x00FFFFFF) / static_cast<float>(0x01000000);
}

// =========================================================================
// Framebuffer & High-Performance Vector Rasterizer
// =========================================================================
struct FrameBuffer {
    std::vector<Color> pixels;
    FrameBuffer() : pixels(WIDTH * HEIGHT, Color(0, 0, 0)) {}

    void clear(const Color& c) {
        std::fill(pixels.begin(), pixels.end(), c);
    }

    inline void blend_pixel(int x, int y, const Color& c, float alpha) {
        if (x < 0 || x >= WIDTH || y < 0 || y >= HEIGHT || alpha <= 0.0f) return;
        size_t idx = y * WIDTH + x;
        float a = clamp(alpha, 0.0f, 1.0f);
        pixels[idx].r = lerp(pixels[idx].r, c.r, a);
        pixels[idx].g = lerp(pixels[idx].g, c.g, a);
        pixels[idx].b = lerp(pixels[idx].b, c.b, a);
    }

    inline void add_pixel(int x, int y, const Color& c, float intensity) {
        if (x < 0 || x >= WIDTH || y < 0 || y >= HEIGHT || intensity <= 0.0f) return;
        size_t idx = y * WIDTH + x;
        pixels[idx].r += c.r * intensity;
        pixels[idx].g += c.g * intensity;
        pixels[idx].b += c.b * intensity;
    }

    void draw_rect(int x0, int y0, int x1, int y1, const Color& c, float alpha) {
        int minx = std::max(0, std::min(x0, x1));
        int maxx = std::min(WIDTH - 1, std::max(x0, x1));
        int miny = std::max(0, std::min(y0, y1));
        int maxy = std::min(HEIGHT - 1, std::max(y0, y1));
        for (int y = miny; y <= maxy; ++y) {
            for (int x = minx; x <= maxx; ++x) {
                blend_pixel(x, y, c, alpha);
            }
        }
    }

    void draw_circle(float cx, float cy, float radius, const Color& c, float alpha) {
        int minx = std::max(0, static_cast<int>(cx - radius - 1));
        int maxx = std::min(WIDTH - 1, static_cast<int>(cx + radius + 1));
        int miny = std::max(0, static_cast<int>(cy - radius - 1));
        int maxy = std::min(HEIGHT - 1, static_cast<int>(cy + radius + 1));
        float r2 = radius * radius;
        for (int y = miny; y <= maxy; ++y) {
            float dy = y - cy;
            for (int x = minx; x <= maxx; ++x) {
                float dx = x - cx;
                float d2 = dx * dx + dy * dy;
                if (d2 <= r2) {
                    float edge = radius - std::sqrt(d2);
                    float a = alpha * clamp(edge + 0.5f, 0.0f, 1.0f);
                    blend_pixel(x, y, c, a);
                }
            }
        }
    }

    void draw_radial_glow(float cx, float cy, float radius, const Color& c, float intensity) {
        int minx = std::max(0, static_cast<int>(cx - radius));
        int maxx = std::min(WIDTH - 1, static_cast<int>(cx + radius));
        int miny = std::max(0, static_cast<int>(cy - radius));
        int maxy = std::min(HEIGHT - 1, static_cast<int>(cy + radius));
        float inv_r = 1.0f / radius;
        for (int y = miny; y <= maxy; ++y) {
            float dy = y - cy;
            for (int x = minx; x <= maxx; ++x) {
                float dx = x - cx;
                float dist = std::sqrt(dx * dx + dy * dy);
                if (dist < radius) {
                    float factor = 1.0f - dist * inv_r;
                    factor = factor * factor * (3.0f - 2.0f * factor);
                    add_pixel(x, y, c, intensity * factor);
                }
            }
        }
    }

    void draw_capsule(Vec2 p0, Vec2 p1, float radius, const Color& c, float alpha) {
        float min_x = std::min(p0.x, p1.x) - radius - 1.0f;
        float max_x = std::max(p0.x, p1.x) + radius + 1.0f;
        float min_y = std::min(p0.y, p1.y) - radius - 1.0f;
        float max_y = std::max(p0.y, p1.y) + radius + 1.0f;

        int x0 = std::max(0, static_cast<int>(min_x));
        int x1 = std::min(WIDTH - 1, static_cast<int>(max_x));
        int y0 = std::max(0, static_cast<int>(min_y));
        int y1 = std::min(HEIGHT - 1, static_cast<int>(max_y));

        Vec2 v = p1 - p0;
        float l2 = v.x * v.x + v.y * v.y;
        float inv_l2 = (l2 > 0.0001f) ? (1.0f / l2) : 0.0f;
        float r2 = radius * radius;

        for (int y = y0; y <= y1; ++y) {
            for (int x = x0; x <= x1; ++x) {
                Vec2 p(static_cast<float>(x), static_cast<float>(y));
                Vec2 w = p - p0;
                float t = clamp((w.x * v.x + w.y * v.y) * inv_l2, 0.0f, 1.0f);
                Vec2 proj = p0 + v * t;
                float dx = p.x - proj.x;
                float dy = p.y - proj.y;
                float d2 = dx * dx + dy * dy;
                if (d2 <= r2) {
                    float d = std::sqrt(d2);
                    float edge = radius - d;
                    blend_pixel(x, y, c, alpha * clamp(edge + 0.5f, 0.0f, 1.0f));
                }
            }
        }
    }

    void draw_triangle(Vec2 p0, Vec2 p1, Vec2 p2, const Color& c, float alpha) {
        int minx = std::max(0, static_cast<int>(std::floor(std::min({p0.x, p1.x, p2.x}))));
        int maxx = std::min(WIDTH - 1, static_cast<int>(std::ceil(std::max({p0.x, p1.x, p2.x}))));
        int miny = std::max(0, static_cast<int>(std::floor(std::min({p0.y, p1.y, p2.y}))));
        int maxy = std::min(HEIGHT - 1, static_cast<int>(std::ceil(std::max({p0.y, p1.y, p2.y}))));

        float denom = (p1.y - p2.y) * (p0.x - p2.x) + (p2.x - p1.x) * (p0.y - p2.y);
        if (std::abs(denom) < 0.0001f) return;
        float inv_denom = 1.0f / denom;

        for (int y = miny; y <= maxy; ++y) {
            float py = y + 0.5f;
            for (int x = minx; x <= maxx; ++x) {
                float px = x + 0.5f;
                float w0 = ((p1.y - p2.y) * (px - p2.x) + (p2.x - p1.x) * (py - p2.y)) * inv_denom;
                float w1 = ((p2.y - p0.y) * (px - p2.x) + (p0.x - p2.x) * (py - p2.y)) * inv_denom;
                float w2 = 1.0f - w0 - w1;
                if (w0 >= 0.0f && w1 >= 0.0f && w2 >= 0.0f) {
                    blend_pixel(x, y, c, alpha);
                }
            }
        }
    }

    void draw_quad(Vec2 p0, Vec2 p1, Vec2 p2, Vec2 p3, const Color& c, float alpha) {
        draw_triangle(p0, p1, p2, c, alpha);
        draw_triangle(p0, p2, p3, c, alpha);
    }

    void draw_line(Vec2 p0, Vec2 p1, float width, const Color& c, float alpha) {
        draw_capsule(p0, p1, width * 0.5f, c, alpha);
    }
};

// =========================================================================
// Audio Synthesis (44.1kHz 16-bit Mono WAV)
// =========================================================================
struct AudioSynth {
    uint32_t seed = 0x854215;
    float next_noise() {
        return (rand_float(seed) * 2.0f) - 1.0f;
    }

    void generate_wav(const std::string& filepath) {
        int total_samples = SAMPLE_RATE * TOTAL_SECONDS;
        std::vector<int16_t> buffer(total_samples, 0);

        // Pre-render components into floating point accumulation
        std::vector<float> mix(total_samples, 0.0f);

        // Low-pass state variable for rain
        float rain_lp = 0.0f;

        // Pluck notes timings and frequencies
        struct Pluck { float t; float freq; float amp; };
        std::vector<Pluck> plucks = {
            {2.0f, 220.0f, 0.35f}, {5.0f, 261.63f, 0.32f}, {8.0f, 196.0f, 0.35f},
            {11.5f, 164.81f, 0.40f}, {17.5f, 220.0f, 0.30f}, {21.0f, 246.94f, 0.35f},
            {25.0f, 220.0f, 0.38f}, {30.5f, 174.61f, 0.45f}, {34.0f, 155.56f, 0.50f},
            {44.0f, 196.0f, 0.45f}, {47.5f, 164.81f, 0.50f}, {50.0f, 146.83f, 0.55f},
            {67.0f, 174.61f, 0.40f}, {69.0f, 164.81f, 0.45f}, {71.5f, 110.0f, 0.50f}
        };

        for (int i = 0; i < total_samples; ++i) {
            float t = static_cast<float>(i) / SAMPLE_RATE;

            // 1. Constant Rain with gentle modulation
            float raw_noise = next_noise();
            rain_lp += 0.065f * (raw_noise - rain_lp);
            float rain_amp = 0.14f + 0.02f * std::sin(t * 0.4f);
            // Duck rain slightly during intense thunder/slam
            if ((t >= 40.0f && t <= 44.0f) || (t >= 63.0f && t <= 66.0f) || (t >= 70.0f && t <= 72.0f)) {
                rain_amp *= 0.55f;
            }
            float sample = rain_lp * rain_amp;

            // 2. Dark drone: 55Hz (A1) + detuned sub-harmonics
            float drone_env = smoothstep(0.0f, 4.0f, t) * (1.0f - smoothstep(73.5f, 75.0f, t));
            float drone = std::sin(TWO_PI * 55.0f * t) * 0.12f
                        + std::sin(TWO_PI * 55.45f * t) * 0.09f
                        + std::sin(TWO_PI * 110.0f * t) * 0.04f
                        + std::sin(TWO_PI * 27.5f * t) * 0.10f;
            sample += drone * drone_env;

            // Low strings swell (rising tension between 30-38s and 46-52s)
            if (t >= 28.0f && t <= 38.0f) {
                float swell = std::sin((t - 28.0f) / 10.0f * PI);
                float cello = (std::sin(TWO_PI * 82.41f * t) + 0.5f * std::sin(TWO_PI * 164.81f * t)) * 0.14f;
                sample += cello * swell;
            }
            if (t >= 45.0f && t <= 52.0f) {
                float swell = (t - 45.0f) / 7.0f;
                float cello = (std::sin(TWO_PI * 73.42f * t) + 0.6f * std::sin(TWO_PI * 146.83f * t)) * 0.20f;
                sample += cello * swell;
            }

            // 3. Piano-like decaying plucks
            for (const auto& p : plucks) {
                if (t >= p.t && t < p.t + 4.0f) {
                    float dt = t - p.t;
                    float decay = std::exp(-dt * 2.2f);
                    float tone = (std::sin(TWO_PI * p.freq * dt)
                                + 0.45f * std::sin(TWO_PI * p.freq * 2.0f * dt)
                                + 0.20f * std::sin(TWO_PI * p.freq * 3.0f * dt)) * p.amp * decay;
                    sample += tone;
                }
            }

            // 4. Knocks (wood knocks: burst + resonance ~190Hz, 340Hz at t=14,15,16, 27,28,29, 73)
            float knock_times[] = {14.0f, 15.0f, 16.0f, 27.0f, 28.0f, 29.0f, 73.0f};
            for (float kt : knock_times) {
                if (t >= kt && t < kt + 0.25f) {
                    float dt = t - kt;
                    float kenv = std::exp(-dt * 24.0f);
                    float wood = std::sin(TWO_PI * 185.0f * dt) * 0.6f + std::sin(TWO_PI * 340.0f * dt) * 0.3f;
                    wood += (next_noise() * 0.2f) * std::exp(-dt * 60.0f);
                    sample += wood * kenv * ((kt >= 70.0f) ? 0.95f : 0.70f);
                }
            }

            // 5. Water Splash at t=36
            if (t >= 36.0f && t < 37.5f) {
                float dt = t - 36.0f;
                float senv = std::exp(-dt * 3.5f);
                float splash_noise = next_noise() * senv * 0.35f;
                float drop = std::sin(TWO_PI * (450.0f - dt * 250.0f) * dt) * std::exp(-dt * 8.0f) * 0.25f;
                sample += splash_noise + drop;
            }

            // 6. Thunder Cracks at t=40 and t=63
            float thunders[] = {40.0f, 63.0f};
            for (float th : thunders) {
                if (t >= th && t < th + 5.0f) {
                    float dt = t - th;
                    float crack = next_noise() * std::exp(-dt * 14.0f) * 0.85f;
                    float rumble = (std::sin(TWO_PI * 45.0f * dt) + 0.5f * std::sin(TWO_PI * 32.0f * dt))
                                 * std::exp(-dt * 0.9f) * 0.55f;
                    sample += crack + rumble;
                }
            }

            // 7. Footsteps splashes
            // Walking footsteps in scenes 1, 3
            if ((t >= 0.5f && t < 12.0f) || (t >= 24.0f && t < 27.0f)) {
                float step_period = 0.58f;
                float phase = std::fmod(t, step_period);
                if (phase < 0.12f) {
                    float fenv = std::exp(-phase * 35.0f);
                    sample += (next_noise() * 0.12f + std::sin(TWO_PI * 120.0f * phase) * 0.15f) * fenv;
                }
            }
            // Running footsteps in scene 5 (52-66s)
            if (t >= 52.0f && t < 66.0f) {
                float step_period = 0.32f;
                float phase = std::fmod(t, step_period);
                if (phase < 0.10f) {
                    float fenv = std::exp(-phase * 45.0f);
                    sample += (next_noise() * 0.22f + std::sin(TWO_PI * 95.0f * phase) * 0.28f) * fenv;
                }
            }

            // 8. Heartbeat during chase (52-66s) speeding up
            if (t >= 51.0f && t < 67.0f) {
                float chase_t = (t - 51.0f) / 16.0f;
                float bpm = lerp(85.0f, 145.0f, chase_t);
                float period = 60.0f / bpm;
                float beat_pos = std::fmod(t, period);
                // "lub-dub" double beat
                if (beat_pos < 0.12f) {
                    float hb = std::sin(TWO_PI * 65.0f * beat_pos) * std::exp(-beat_pos * 30.0f) * 0.55f;
                    sample += hb;
                } else if (beat_pos >= 0.16f && beat_pos < 0.26f) {
                    float bp2 = beat_pos - 0.16f;
                    float hb = std::sin(TWO_PI * 55.0f * bp2) * std::exp(-bp2 * 35.0f) * 0.42f;
                    sample += hb;
                }
            }

            // 9. Tension Riser before reveal (32-36s, and 48-52s)
            if (t >= 32.0f && t < 36.0f) {
                float rt = (t - 32.0f) / 4.0f;
                float rfreq = lerp(120.0f, 650.0f, rt * rt);
                sample += std::sin(TWO_PI * rfreq * t) * (rt * 0.22f);
            }
            if (t >= 48.0f && t < 52.0f) {
                float rt = (t - 48.0f) / 4.0f;
                float rfreq = lerp(180.0f, 880.0f, rt * rt);
                sample += std::sin(TWO_PI * rfreq * t) * (rt * 0.28f);
            }

            // 10. Door Creak (68s) & Slam (70s)
            if (t >= 68.0f && t < 69.8f) {
                float dt = t - 68.0f;
                float creak_freq = 420.0f + 180.0f * std::sin(dt * 12.0f);
                float creak = std::sin(TWO_PI * creak_freq * dt) * (next_noise() * 0.3f + 0.7f)
                            * smoothstep(0.0f, 0.4f, dt) * (1.0f - smoothstep(1.4f, 1.8f, dt)) * 0.35f;
                sample += creak;
            }
            if (t >= 70.0f && t < 72.5f) {
                float dt = t - 70.0f;
                float slam = (std::sin(TWO_PI * 45.0f * dt) * 0.65f + next_noise() * 0.45f) * std::exp(-dt * 4.5f);
                sample += slam * 0.95f;
            }

            mix[i] = sample;
        }

        // Soft limiter / clipping & convert to 16-bit PCM
        for (int i = 0; i < total_samples; ++i) {
            float s = mix[i];
            // tanh soft-clip
            s = std::tanh(s * 1.15f);
            int32_t val = static_cast<int32_t>(s * 32000.0f);
            if (val > 32767) val = 32767;
            if (val < -32768) val = -32768;
            buffer[i] = static_cast<int16_t>(val);
        }

        // Write WAV file
        std::ofstream wav(filepath, std::ios::binary);
        if (!wav) {
            std::cerr << "Failed to write " << filepath << "\n";
            return;
        }

        uint32_t data_size = total_samples * sizeof(int16_t);
        uint32_t file_size = 36 + data_size;

        wav.write("RIFF", 4);
        wav.write(reinterpret_cast<const char*>(&file_size), 4);
        wav.write("WAVE", 4);
        wav.write("fmt ", 4);
        uint32_t subchunk1_size = 16;
        uint16_t audio_format = 1; // PCM
        uint16_t num_channels = 1;
        uint32_t sample_rate = SAMPLE_RATE;
        uint32_t byte_rate = SAMPLE_RATE * sizeof(int16_t);
        uint16_t block_align = sizeof(int16_t);
        uint16_t bits_per_sample = 16;

        wav.write(reinterpret_cast<const char*>(&subchunk1_size), 4);
        wav.write(reinterpret_cast<const char*>(&audio_format), 2);
        wav.write(reinterpret_cast<const char*>(&num_channels), 2);
        wav.write(reinterpret_cast<const char*>(&sample_rate), 4);
        wav.write(reinterpret_cast<const char*>(&byte_rate), 4);
        wav.write(reinterpret_cast<const char*>(&block_align), 2);
        wav.write(reinterpret_cast<const char*>(&bits_per_sample), 2);

        wav.write("data", 4);
        wav.write(reinterpret_cast<const char*>(&data_size), 4);
        wav.write(reinterpret_cast<const char*>(buffer.data()), data_size);
    }
};

// =========================================================================
// Scene Art, Characters & Camera Control
// =========================================================================

struct Camera {
    Vec2 pos = {0, 0};
    float zoom = 1.0f;
    float shake = 0.0f;
};

// Character pose structure
struct BoyPose {
    Vec2 pos;
    float scale = 1.0f;
    float walk_cycle = 0.0f;
    float run_cycle = 0.0f;
    float arm_point = 0.0f;
    float arm_reach = 0.0f;
    float cover_ears = 0.0f;
    float cower = 0.0f;
    float head_turn = 0.0f;
    float eye_look_x = 0.0f;
    float eye_look_y = 0.0f;
    float eye_blink = 0.0f;
    int mouth_mode = 0; // 0=calm, 1=scared open, 2=scream
    float wind = 1.0f;
    bool facing_left = false;
};

// Render Alley Elements
void draw_parallax_buildings(FrameBuffer& fb, float cam_x, float cam_y) {
    // Deep stormy night background gradient
    for (int y = 0; y < HEIGHT; ++y) {
        float f = static_cast<float>(y) / HEIGHT;
        Color sky = Color(0.015f, 0.025f, 0.045f) * (1.0f - f) + Color(0.04f, 0.05f, 0.08f) * f;
        for (int x = 0; x < WIDTH; ++x) {
            fb.pixels[y * WIDTH + x] = sky;
        }
    }

    // Moon with misty halo
    float moon_cx = 580.0f - cam_x * 0.05f;
    float moon_cy = 220.0f - cam_y * 0.05f;
    fb.draw_radial_glow(moon_cx, moon_cy, 180.0f, Color(0.4f, 0.5f, 0.65f), 0.35f);
    fb.draw_circle(moon_cx, moon_cy, 36.0f, Color(0.85f, 0.90f, 0.95f), 0.9f);

    // Far silhouette buildings
    float far_ox = -cam_x * 0.15f;
    for (int b = -2; b < 10; ++b) {
        float bx = b * 170.0f + far_ox;
        float bw = 150.0f;
        float bh = 450.0f + std::sin(b * 3.7f) * 120.0f;
        fb.draw_rect(static_cast<int>(bx), static_cast<int>(600 - bh),
                     static_cast<int>(bx + bw), 700, Color(0.02f, 0.03f, 0.05f), 1.0f);
    }

    // Midground buildings with warm windows and brick courses
    float mid_ox = -cam_x * 0.40f;
    for (int b = -2; b < 10; ++b) {
        float bx = b * 240.0f + mid_ox;
        float bw = 220.0f;
        float bh = 580.0f + std::sin(b * 5.1f) * 140.0f;
        Color bcol = Color(0.04f, 0.05f, 0.07f);
        fb.draw_rect(static_cast<int>(bx), static_cast<int>(820 - bh),
                     static_cast<int>(bx + bw), 840, bcol, 1.0f);

        // Windows
        for (int wy = 0; wy < 4; ++wy) {
            for (int wx = 0; wx < 3; ++wx) {
                float win_x = bx + 25.0f + wx * 60.0f;
                float win_y = (820 - bh) + 40.0f + wy * 85.0f;
                if (win_y < 800) {
                    bool lit = ((b * 7 + wx * 3 + wy) % 5 == 1 || (b + wx + wy) % 4 == 0);
                    Color win_c = lit ? Color(0.95f, 0.65f, 0.20f) : Color(0.02f, 0.025f, 0.04f);
                    fb.draw_rect(static_cast<int>(win_x), static_cast<int>(win_y),
                                 static_cast<int>(win_x + 32), static_cast<int>(win_y + 48), win_c, lit ? 0.9f : 0.8f);
                    if (lit) {
                        fb.draw_radial_glow(win_x + 16, win_y + 24, 60.0f, Color(0.95f, 0.55f, 0.15f), 0.25f);
                    }
                }
            }
        }
    }

    // Hanging wires
    for (int w = 0; w < 3; ++w) {
        float y_wire = 280.0f + w * 70.0f;
        for (int sx = 0; sx < WIDTH; sx += 40) {
            float sag = std::sin(sx * 0.005f + w) * 25.0f;
            fb.draw_line(Vec2(sx, y_wire + sag), Vec2(sx + 40, y_wire + sag + 1.0f), 2.0f, Color(0.01f, 0.015f, 0.02f), 0.85f);
        }
    }
}

// Street lamps with large volumetric warm glow
void draw_street_lamp(FrameBuffer& fb, float x, float y, float cam_x) {
    float lx = x - cam_x;
    if (lx < -150 || lx > WIDTH + 150) return;

    // Post
    fb.draw_capsule(Vec2(lx, y), Vec2(lx, y - 360), 6.0f, Color(0.03f, 0.035f, 0.04f), 1.0f);
    // Arm
    fb.draw_capsule(Vec2(lx, y - 350), Vec2(lx + 45, y - 380), 5.0f, Color(0.03f, 0.035f, 0.04f), 1.0f);
    // Housing
    fb.draw_rect(static_cast<int>(lx + 35), static_cast<int>(y - 410),
                 static_cast<int>(lx + 55), static_cast<int>(y - 370), Color(0.02f, 0.02f, 0.02f), 1.0f);

    // Warm Lantern Bulb
    Vec2 bulb(lx + 45, y - 390);
    fb.draw_circle(bulb.x, bulb.y, 8.0f, Color(1.0f, 0.95f, 0.70f), 1.0f);

    // Big warm glow halo + light cone
    fb.draw_radial_glow(bulb.x, bulb.y, 220.0f, Color(1.0f, 0.65f, 0.18f), 0.75f);
    fb.draw_radial_glow(bulb.x, bulb.y, 380.0f, Color(0.9f, 0.45f, 0.08f), 0.35f);

    // Downward projected light cone to ground
    fb.draw_triangle(bulb, Vec2(bulb.x - 240, y + 20), Vec2(bulb.x + 240, y + 20),
                     Color(0.85f, 0.60f, 0.15f), 0.06f);

    // Shimmering reflection on wet ground
    fb.draw_capsule(Vec2(bulb.x, y + 10), Vec2(bulb.x + 10, y + 180), 32.0f, Color(0.95f, 0.60f, 0.15f), 0.18f);
    fb.draw_capsule(Vec2(bulb.x - 15, y + 60), Vec2(bulb.x + 20, y + 140), 16.0f, Color(1.0f, 0.85f, 0.45f), 0.22f);
}

// Wet cobblestone ground with perspective and puddles
void draw_ground(FrameBuffer& fb, float cam_x) {
    int ground_y = 960;
    for (int y = ground_y; y < HEIGHT; ++y) {
        float f = static_cast<float>(y - ground_y) / (HEIGHT - ground_y);
        // Base wet street color
        Color base = Color(0.10f, 0.12f, 0.16f) * (1.0f - f) + Color(0.05f, 0.06f, 0.09f) * f;
        for (int x = 0; x < WIDTH; ++x) {
            fb.blend_pixel(x, y, base, 0.95f);
        }
    }

    // Cobblestone horizontal grooves
    for (int y = ground_y; y < HEIGHT; y += 12) {
        float depth = (y - ground_y) / static_cast<float>(HEIGHT - ground_y);
        int spacing = static_cast<int>(8 + depth * 14);
        fb.draw_line(Vec2(0, y), Vec2(WIDTH, y), 1.5f, Color(0.015f, 0.02f, 0.025f), 0.6f);

        // Perspective vertical ticks
        for (int x = -static_cast<int>(cam_x * 0.8f) % spacing; x < WIDTH; x += spacing) {
            fb.draw_line(Vec2(x, y), Vec2(x + 2, y + 8), 1.0f, Color(0.015f, 0.02f, 0.025f), 0.45f);
        }
    }

    // Puddle specular sheens
    for (int p = 0; p < 5; ++p) {
        float px = (p * 260.0f + 110.0f) - cam_x * 0.85f;
        float py = ground_y + 40.0f + p * 35.0f;
        fb.draw_capsule(Vec2(px - 50, py), Vec2(px + 50, py), 12.0f, Color(0.12f, 0.16f, 0.22f), 0.40f);
        fb.draw_capsule(Vec2(px - 30, py), Vec2(px + 30, py), 4.0f, Color(0.25f, 0.32f, 0.42f), 0.30f);
    }
}

// Circular Stone Well with Posts and Roof
void draw_well(FrameBuffer& fb, float x, float y, float cam_x, float bucket_sway, float ripple_time) {
    float wx = x - cam_x;
    if (wx < -250 || wx > WIDTH + 250) return;

    // Well stone base
    float well_w = 150.0f;
    float well_h = 130.0f;
    Vec2 center(wx, y);

    // Stone blocks texture
    for (int row = 0; row < 5; ++row) {
        float ry = y - well_h + row * 26.0f;
        float rw = well_w * (1.0f - row * 0.03f);
        fb.draw_capsule(Vec2(wx - rw, ry), Vec2(wx + rw, ry), 13.0f, Color(0.16f, 0.18f, 0.22f), 1.0f);
        // Stone shading
        for (float sx = -rw + 15; sx < rw - 10; sx += 32.0f) {
            fb.draw_capsule(Vec2(wx + sx, ry - 6), Vec2(wx + sx, ry + 6), 1.5f, Color(0.03f, 0.035f, 0.04f), 0.8f);
        }
    }

    // Well inner dark hole (ellipse)
    Vec2 hole_pos(wx, y - well_h);
    fb.draw_capsule(Vec2(hole_pos.x - well_w * 0.85f, hole_pos.y), Vec2(hole_pos.x + well_w * 0.85f, hole_pos.y),
                    16.0f, Color(0.01f, 0.02f, 0.04f), 1.0f);

    // Water ripple highlights inside
    if (ripple_time > 0.0f) {
        float r_radius = std::fmod(ripple_time * 60.0f, 65.0f);
        fb.draw_capsule(Vec2(hole_pos.x - r_radius, hole_pos.y), Vec2(hole_pos.x + r_radius, hole_pos.y),
                        4.0f, Color(0.18f, 0.28f, 0.40f), 0.65f * (1.0f - r_radius / 65.0f));
    }

    // Wooden upright posts
    fb.draw_capsule(Vec2(wx - well_w * 0.80f, y), Vec2(wx - well_w * 0.80f, y - 220), 8.0f, Color(0.08f, 0.06f, 0.04f), 1.0f);
    fb.draw_capsule(Vec2(wx + well_w * 0.80f, y), Vec2(wx + well_w * 0.80f, y - 220), 8.0f, Color(0.08f, 0.06f, 0.04f), 1.0f);
    // Crossbeam
    fb.draw_capsule(Vec2(wx - well_w * 0.85f, y - 215), Vec2(wx + well_w * 0.85f, y - 215), 6.0f, Color(0.10f, 0.07f, 0.05f), 1.0f);

    // Pitched wooden roof
    Vec2 roof_top(wx, y - 280);
    Vec2 roof_l(wx - well_w - 20, y - 205);
    Vec2 roof_r(wx + well_w + 20, y - 205);
    fb.draw_triangle(roof_top, roof_l, roof_r, Color(0.06f, 0.045f, 0.035f), 1.0f);
    fb.draw_line(roof_top, roof_l, 4.0f, Color(0.12f, 0.09f, 0.07f), 1.0f);
    fb.draw_line(roof_top, roof_r, 4.0f, Color(0.04f, 0.03f, 0.02f), 1.0f);

    // Swaying Rope & Bucket
    float rope_hang = 120.0f;
    float sway_angle = std::sin(bucket_sway) * 0.18f;
    Vec2 rope_start(wx, y - 215);
    Vec2 rope_end(wx + std::sin(sway_angle) * rope_hang, y - 215 + std::cos(sway_angle) * rope_hang);
    fb.draw_line(rope_start, rope_end, 2.5f, Color(0.40f, 0.35f, 0.25f), 1.0f);

    // Bucket
    fb.draw_capsule(Vec2(rope_end.x - 14, rope_end.y), Vec2(rope_end.x + 14, rope_end.y), 12.0f,
                    Color(0.12f, 0.09f, 0.06f), 1.0f);
    fb.draw_circle(rope_end.x, rope_end.y - 8, 8.0f, Color(0.20f, 0.15f, 0.10f), 1.0f);
}

// Shadow Figure Rising and Lurking
void draw_shadow_figure(FrameBuffer& fb, float x, float y, float cam_x, float rise_t, float arm_reach, bool facing_left) {
    if (rise_t <= 0.0f) return;
    float sx = x - cam_x;
    float current_h = lerp(60.0f, 740.0f, rise_t);
    Vec2 base(sx, y);
    Vec2 head(sx + std::sin(rise_t * 5.0f) * 15.0f, y - current_h);

    // Dark smoke wisps at base
    for (int w = -3; w <= 3; ++w) {
        float wx = base.x + w * 22.0f;
        fb.draw_radial_glow(wx, base.y - 10, 60.0f, Color(0.01f, 0.015f, 0.02f), 0.5f * rise_t);
    }

    // Slender torso
    fb.draw_triangle(Vec2(base.x-85.0f*rise_t,base.y), Vec2(base.x+85.0f*rise_t,base.y), head, Color(0.015f,0.02f,0.035f), 0.97f);
    fb.draw_capsule(base, head, 30.0f, Color(0.02f, 0.025f, 0.04f), 0.98f);

    // Lurking Head
    fb.draw_circle(head.x, head.y, 34.0f, Color(0.02f, 0.025f, 0.04f), 1.0f);

    // Glowing white eyes (piercing supernatural slits)
    float eye_sign = facing_left ? -1.0f : 1.0f;
    Vec2 eye1(head.x + eye_sign * 8.0f, head.y - 4.0f);
    Vec2 eye2(head.x + eye_sign * 18.0f, head.y - 5.0f);
    fb.draw_circle(eye1.x, eye1.y, 3.5f, Color(1.0f, 1.0f, 1.0f), 1.0f);
    fb.draw_circle(eye2.x, eye2.y, 3.0f, Color(1.0f, 1.0f, 1.0f), 1.0f);
    fb.draw_radial_glow(eye1.x, eye1.y, 14.0f, Color(0.85f, 0.95f, 1.0f), 0.9f);
    fb.draw_radial_glow(eye2.x, eye2.y, 14.0f, Color(0.85f, 0.95f, 1.0f), 0.9f);

    // Spindly elongated arms & needle fingers
    float shoulder_y = head.y + 55.0f;
    float reach_dir = facing_left ? -1.0f : 1.0f;

    for (int side = 0; side < 2; ++side) {
        float side_sign = (side == 0) ? -0.8f : 0.8f;
        Vec2 shoulder(head.x + side_sign * 22.0f, shoulder_y);
        Vec2 elbow(shoulder.x + side_sign * 70.0f + reach_dir * arm_reach * 40.0f, shoulder.y + 150.0f + side * 25.0f);
        Vec2 hand(elbow.x + reach_dir * (50.0f + arm_reach * 110.0f), elbow.y + 130.0f + side * 30.0f);

        fb.draw_capsule(shoulder, elbow, 11.0f, Color(0.01f, 0.01f, 0.015f), 0.95f);
        fb.draw_capsule(elbow, hand, 8.0f, Color(0.01f, 0.01f, 0.015f), 0.95f);

        // Claws / needle fingers
        for (int f = -2; f <= 2; ++f) {
            Vec2 finger_tip = hand + Vec2(reach_dir * 28.0f, 34.0f + f * 8.0f);
            fb.draw_capsule(hand, finger_tip, 2.0f, Color(0.01f, 0.01f, 0.015f), 0.95f);
        }
    }
}

// Main Character: Articulated Boy with dynamic scarf & facial expressions
void draw_boy(FrameBuffer& fb, const BoyPose& pose, float cam_x) {
    float bx = pose.pos.x - cam_x;
    float by = pose.pos.y;
    float s = pose.scale;
    float flip = pose.facing_left ? -1.0f : 1.0f;

    // Cycle math
    float w_sin = std::sin(pose.walk_cycle);
    float w_cos = std::cos(pose.walk_cycle);
    float r_sin = std::sin(pose.run_cycle);
    float r_cos = std::cos(pose.run_cycle);

    // Body bob and tilt
    float bob = (pose.run_cycle > 0.0f) ? std::abs(r_sin) * 16.0f * s : std::abs(w_sin) * 8.0f * s;
    float lean = (pose.run_cycle > 0.0f) ? 0.32f * flip : (pose.cower * -0.25f * flip);
    Vec2 hips(bx, by - 165.0f * s - bob + pose.cower * 35.0f * s);

    // Far Leg (Darker depth shading)
    float far_leg_angle = (pose.run_cycle > 0.0f) ? -r_sin * 0.95f : -w_sin * 0.65f;
    Vec2 far_hip = hips + Vec2(-flip * 8.0f * s, 0);
    Vec2 far_knee = far_hip + Vec2(std::sin(far_leg_angle) * 75.0f * s, std::cos(far_leg_angle) * 75.0f * s);
    Vec2 far_foot = far_knee + Vec2(std::sin(far_leg_angle + 0.2f) * 75.0f * s, std::cos(far_leg_angle + 0.2f) * 75.0f * s);

    fb.draw_capsule(far_hip, far_knee, 16.0f * s, Color(0.07f, 0.09f, 0.13f), 1.0f);
    fb.draw_capsule(far_knee, far_foot, 13.0f * s, Color(0.07f, 0.09f, 0.13f), 1.0f);
    fb.draw_capsule(far_foot, far_foot + Vec2(flip * 24.0f * s, 0), 11.0f * s, Color(0.04f, 0.04f, 0.05f), 1.0f);

    // Near Leg
    float near_leg_angle = (pose.run_cycle > 0.0f) ? r_sin * 0.95f : w_sin * 0.65f;
    Vec2 near_hip = hips + Vec2(flip * 8.0f * s, 0);
    Vec2 near_knee = near_hip + Vec2(std::sin(near_leg_angle) * 75.0f * s, std::cos(near_leg_angle) * 75.0f * s);
    Vec2 near_foot = near_knee + Vec2(std::sin(near_leg_angle + 0.2f) * 75.0f * s, std::cos(near_leg_angle + 0.2f) * 75.0f * s);

    fb.draw_capsule(near_hip, near_knee, 17.0f * s, Color(0.12f, 0.15f, 0.22f), 1.0f);
    fb.draw_capsule(near_knee, near_foot, 14.0f * s, Color(0.12f, 0.15f, 0.22f), 1.0f);
    fb.draw_capsule(near_foot, near_foot + Vec2(flip * 24.0f * s, 0), 12.0f * s, Color(0.06f, 0.06f, 0.08f), 1.0f);

    // Torso (Duffel Coat with shading, belt, buttons)
    Vec2 shoulders = hips + Vec2(std::sin(lean) * 115.0f * s, -std::cos(lean) * 115.0f * s);
    fb.draw_capsule(hips, shoulders, 28.0f * s, Color(0.16f, 0.22f, 0.34f), 1.0f);

    // Coat toggle buttons & seam
    Vec2 coat_mid = hips * 0.5f + shoulders * 0.5f;
    fb.draw_line(hips, shoulders, 3.0f * s, Color(0.05f, 0.06f, 0.08f), 0.9f);
    for (int btn = -1; btn <= 1; ++btn) {
        Vec2 bpos = coat_mid + (shoulders - hips) * (btn * 0.22f);
        fb.draw_circle(bpos.x, bpos.y, 4.0f * s, Color(0.65f, 0.55f, 0.35f), 1.0f);
    }

    // Head, Neck & Hair
    Vec2 neck = shoulders + Vec2(std::sin(lean) * 15.0f * s, -std::cos(lean) * 15.0f * s);
    Vec2 head = neck + Vec2(flip * pose.head_turn * 12.0f * s, -42.0f * s);

    // Neck
    fb.draw_capsule(shoulders, neck, 12.0f * s, Color(0.78f, 0.62f, 0.52f), 1.0f);

    // Head base (Skin tone)
    fb.draw_circle(head.x, head.y, 27.0f * s, Color(0.85f, 0.68f, 0.56f), 1.0f);
    // Ears
    fb.draw_circle(head.x - flip * 22.0f * s, head.y, 7.0f * s, Color(0.80f, 0.62f, 0.50f), 1.0f);

    // Messy dark hair with fringe
    for (int hair = -3; hair <= 3; ++hair) {
        Vec2 hlock = head + Vec2(hair * 8.0f * s, -14.0f * s);
        fb.draw_circle(hlock.x, hlock.y - 12.0f * s, 16.0f * s, Color(0.08f, 0.07f, 0.09f), 1.0f);
    }
    // Fringe hanging on forehead
    fb.draw_capsule(head + Vec2(0, -22.0f * s), head + Vec2(flip * 14.0f * s, -6.0f * s), 6.0f * s, Color(0.08f, 0.07f, 0.09f), 1.0f);

    // Eyes (with looking direction & blinking)
    if (pose.eye_blink < 0.85f) {
        Vec2 eye_pos = head + Vec2(flip * 10.0f * s, -2.0f * s);
        // Eyeball white
        fb.draw_circle(eye_pos.x, eye_pos.y, 6.0f * s, Color(0.95f, 0.95f, 0.95f), 1.0f);
        // Iris / pupil
        Vec2 pupil = eye_pos + Vec2(pose.eye_look_x * 3.0f * s, pose.eye_look_y * 2.0f * s);
        fb.draw_circle(pupil.x, pupil.y, 3.2f * s, Color(0.12f, 0.18f, 0.28f), 1.0f);
        // Specular eye glint
        fb.draw_circle(pupil.x - 1.0f, pupil.y - 1.0f, 1.2f * s, Color(1, 1, 1), 1.0f);

        // Eyebrow (worried/scared tilt)
        float brow_tilt = (pose.mouth_mode >= 1) ? 0.35f : -0.1f;
        Vec2 brow_start = eye_pos + Vec2(-6.0f * s, -9.0f * s + brow_tilt * 5.0f * s);
        Vec2 brow_end = eye_pos + Vec2(6.0f * s, -9.0f * s - brow_tilt * 5.0f * s);
        fb.draw_line(brow_start, brow_end, 2.5f * s, Color(0.09f, 0.07f, 0.06f), 1.0f);
    } else {
        // Closed eyelid slit
        Vec2 eye_pos = head + Vec2(flip * 10.0f * s, -2.0f * s);
        fb.draw_line(eye_pos - Vec2(5.0f * s, 0), eye_pos + Vec2(5.0f * s, 0), 2.0f * s, Color(0.3f, 0.2f, 0.15f), 1.0f);
    }

    // Mouth Expression
    Vec2 mouth = head + Vec2(flip * 11.0f * s, 13.0f * s);
    if (pose.mouth_mode == 0) {
        // Calm / neutral
        fb.draw_line(mouth - Vec2(4.0f * s, 0), mouth + Vec2(4.0f * s, 0), 2.0f * s, Color(0.35f, 0.18f, 0.15f), 1.0f);
    } else if (pose.mouth_mode == 1) {
        // Scared open 'o'
        fb.draw_circle(mouth.x, mouth.y, 4.5f * s, Color(0.25f, 0.08f, 0.08f), 1.0f);
    } else {
        // Terrified scream
        fb.draw_capsule(mouth - Vec2(0, 3.0f * s), mouth + Vec2(0, 6.0f * s), 5.5f * s, Color(0.18f, 0.04f, 0.04f), 1.0f);
    }

    // Flowing Red Scarf (6 articulated lagged segments waving in wind)
    Vec2 scarf_root = neck + Vec2(-flip * 6.0f * s, 4.0f * s);
    fb.draw_capsule(scarf_root, scarf_root + Vec2(flip * 12.0f * s, 0), 10.0f * s, Color(0.80f, 0.12f, 0.15f), 1.0f);

    Vec2 prev_seg = scarf_root;
    for (int seg = 1; seg <= 6; ++seg) {
        float wave = std::sin(pose.wind * 6.0f - seg * 0.7f) * 12.0f * s;
        float tail_drag = (pose.run_cycle > 0.0f) ? -flip * seg * 24.0f * s : -flip * seg * 15.0f * s;
        Vec2 curr_seg = scarf_root + Vec2(tail_drag, wave + seg * 4.0f * s);
        float width = (10.0f - seg * 1.1f) * s;
        fb.draw_capsule(prev_seg, curr_seg, width, Color(0.85f - seg * 0.04f, 0.12f, 0.15f), 1.0f);
        prev_seg = curr_seg;
    }

    // Arms
    // Far Arm (Swing or cower)
    float far_arm_angle = (pose.run_cycle > 0.0f) ? r_sin * 0.95f : w_sin * 0.65f;
    Vec2 far_shoulder = shoulders + Vec2(-flip * 16.0f * s, 0);
    Vec2 far_elbow = far_shoulder + Vec2(std::sin(far_arm_angle) * 55.0f * s, std::cos(far_arm_angle) * 55.0f * s);
    Vec2 far_hand = far_elbow + Vec2(std::sin(far_arm_angle + 0.3f) * 50.0f * s, std::cos(far_arm_angle + 0.3f) * 50.0f * s);

    if (pose.cover_ears > 0.0f) {
        far_elbow = head + Vec2(-flip * 25.0f * s, 10.0f * s);
        far_hand = head + Vec2(-flip * 15.0f * s, -10.0f * s);
    }

    fb.draw_capsule(far_shoulder, far_elbow, 12.0f * s, Color(0.08f, 0.10f, 0.13f), 1.0f);
    fb.draw_capsule(far_elbow, far_hand, 10.0f * s, Color(0.08f, 0.10f, 0.13f), 1.0f);
    fb.draw_circle(far_hand.x, far_hand.y, 8.0f * s, Color(0.70f, 0.54f, 0.44f), 1.0f);

    // Near Arm (swinging, pointing, reaching to well, or covering ears)
    Vec2 near_shoulder = shoulders + Vec2(flip * 16.0f * s, 0);
    Vec2 near_elbow, near_hand;

    if (pose.cover_ears > 0.0f) {
        near_elbow = head + Vec2(flip * 25.0f * s, 10.0f * s);
        near_hand = head + Vec2(flip * 15.0f * s, -10.0f * s);
    } else if (pose.arm_point > 0.0f) {
        near_elbow = near_shoulder + Vec2(flip * 55.0f * s, -15.0f * s);
        near_hand = near_elbow + Vec2(flip * 55.0f * s, -10.0f * s);
    } else if (pose.arm_reach > 0.0f) {
        near_elbow = near_shoulder + Vec2(flip * 50.0f * s, -5.0f * s);
        near_hand = near_elbow + Vec2(flip * 60.0f * s, 15.0f * s);
    } else {
        float near_arm_angle = (pose.run_cycle > 0.0f) ? -r_sin * 0.95f : -w_sin * 0.65f;
        near_elbow = near_shoulder + Vec2(std::sin(near_arm_angle) * 55.0f * s, std::cos(near_arm_angle) * 55.0f * s);
        near_hand = near_elbow + Vec2(std::sin(near_arm_angle + 0.3f) * 50.0f * s, std::cos(near_arm_angle + 0.3f) * 50.0f * s);
    }

    fb.draw_capsule(near_shoulder, near_elbow, 14.0f * s, Color(0.18f, 0.25f, 0.38f), 1.0f);
    fb.draw_capsule(near_elbow, near_hand, 11.0f * s, Color(0.18f, 0.25f, 0.38f), 1.0f);
    fb.draw_circle(near_hand.x, near_hand.y, 9.0f * s, Color(0.85f, 0.68f, 0.56f), 1.0f);
}

// Scene 6 Ending Door
void draw_ending_door(FrameBuffer& fb, float cam_x, bool door_open, bool eyes_visible) {
    float dx = 480.0f - cam_x;
    float dy = 1050.0f;
    float dw = 220.0f;
    float dh = 520.0f;

    // Door frame
    fb.draw_rect(static_cast<int>(dx - 12), static_cast<int>(dy - dh - 12),
                 static_cast<int>(dx + dw + 12), static_cast<int>(dy + 8), Color(0.04f, 0.035f, 0.03f), 1.0f);

    // Warm Porch lamp above door
    Vec2 porch_lamp(dx + dw * 0.5f, dy - dh - 40.0f);
    fb.draw_circle(porch_lamp.x, porch_lamp.y, 10.0f, Color(1.0f, 0.95f, 0.75f), 1.0f);
    fb.draw_radial_glow(porch_lamp.x, porch_lamp.y, 240.0f, Color(1.0f, 0.70f, 0.25f), 0.85f);

    if (door_open) {
        // Interior warm glow
        fb.draw_rect(static_cast<int>(dx), static_cast<int>(dy - dh),
                     static_cast<int>(dx + dw), static_cast<int>(dy), Color(0.95f, 0.75f, 0.35f), 1.0f);
        fb.draw_radial_glow(dx + dw * 0.5f, dy - dh * 0.5f, 200.0f, Color(1.0f, 0.65f, 0.2f), 0.7f);
    } else {
        // Heavy wooden closed door
        fb.draw_rect(static_cast<int>(dx), static_cast<int>(dy - dh),
                     static_cast<int>(dx + dw), static_cast<int>(dy), Color(0.14f, 0.09f, 0.06f), 1.0f);
        // Vertical planks
        for (float px = dx + 35.0f; px < dx + dw; px += 35.0f) {
            fb.draw_line(Vec2(px, dy - dh), Vec2(px, dy), 2.0f, Color(0.05f, 0.03f, 0.02f), 0.8f);
        }
        // Iron knocker
        fb.draw_circle(dx + dw * 0.5f, dy - dh * 0.55f, 14.0f, Color(0.03f, 0.03f, 0.03f), 1.0f);

        // Dark frosted window panel on door
        float win_y = dy - dh + 45.0f;
        fb.draw_rect(static_cast<int>(dx + 35), static_cast<int>(win_y),
                     static_cast<int>(dx + dw - 35), static_cast<int>(win_y + 80), Color(0.02f, 0.025f, 0.035f), 1.0f);

        // Supernatural eyes appearing inside the window panel
        if (eyes_visible) {
            Vec2 eye_l(dx + dw * 0.5f - 18.0f, win_y + 40.0f);
            Vec2 eye_r(dx + dw * 0.5f + 18.0f, win_y + 40.0f);
            fb.draw_circle(eye_l.x, eye_l.y, 4.5f, Color(1, 1, 1), 1.0f);
            fb.draw_circle(eye_r.x, eye_r.y, 4.5f, Color(1, 1, 1), 1.0f);
            fb.draw_radial_glow(eye_l.x, eye_l.y, 35.0f, Color(0.85f, 0.95f, 1.0f), 0.95f);
            fb.draw_radial_glow(eye_r.x, eye_r.y, 35.0f, Color(0.85f, 0.95f, 1.0f), 0.95f);
        }
    }
}

// Falling Rain Streaks & Splashes
void draw_rain_and_splashes(FrameBuffer& fb, float t, uint32_t& rand_state) {
    // Layer 1: Distant subtle rain
    for (int i = 0; i < 220; ++i) {
        float rx = rand_float(rand_state) * (WIDTH + 200) - 100.0f;
        float ry = std::fmod(rand_float(rand_state) * HEIGHT + t * 950.0f, static_cast<float>(HEIGHT));
        fb.draw_line(Vec2(rx, ry), Vec2(rx - 8.0f, ry + 24.0f), 1.0f, Color(0.40f, 0.50f, 0.65f), 0.25f);
    }
    // Layer 2: Foreground faster rain
    for (int i = 0; i < 160; ++i) {
        float rx = rand_float(rand_state) * (WIDTH + 200) - 100.0f;
        float ry = std::fmod(rand_float(rand_state) * HEIGHT + t * 1450.0f, static_cast<float>(HEIGHT));
        fb.draw_line(Vec2(rx, ry), Vec2(rx - 14.0f, ry + 42.0f), 1.8f, Color(0.55f, 0.65f, 0.80f), 0.40f);

        // Ground splashes
        if (ry > 840.0f && rand_float(rand_state) < 0.20f) {
            fb.draw_capsule(Vec2(rx - 6, ry), Vec2(rx + 6, ry), 2.0f, Color(0.6f, 0.7f, 0.85f), 0.45f);
        }
    }
}

// Post-Processing: Film grain, Vignette, Lightning flash, Subtitle safe area
void apply_post_processing(FrameBuffer& fb, float t, float lightning_flash, uint32_t& rand_state) {
    for (int y = 0; y < HEIGHT; ++y) {
        float ny = (y - HEIGHT * 0.5f) / (HEIGHT * 0.5f);

        // Darken bottom 220px cleanly for subtitle overlay
        float sub_darken = 1.0f;
        if (y > HEIGHT - 220) {
            float sf = (y - (HEIGHT - 220)) / 220.0f;
            sub_darken = 1.0f - sf * 0.65f;
        }

        for (int x = 0; x < WIDTH; ++x) {
            float nx = (x - WIDTH * 0.5f) / (WIDTH * 0.5f);
            size_t idx = y * WIDTH + x;
            Color c = fb.pixels[idx];

            // Vignette
            float dist2 = nx * nx + ny * ny;
            float vig = clamp(1.0f - dist2 * 0.35f, 0.0f, 1.0f);
            c = c * (vig * sub_darken);

            // Lightning Flash (t=40s and t=63s)
            if (lightning_flash > 0.0f) {
                Color lcol(0.75f, 0.85f, 1.0f);
                c.r = lerp(c.r, lcol.r, lightning_flash * 0.38f);
                c.g = lerp(c.g, lcol.g, lightning_flash * 0.38f);
                c.b = lerp(c.b, lcol.b, lightning_flash * 0.45f);
            }

            // Cinematic Color Grading: subtle cool blue in shadows, preserve warm amber highlights
            float lum = c.r * 0.299f + c.g * 0.587f + c.b * 0.114f;
            c.r += (0.01f - lum * 0.02f);
            c.b += (0.04f - lum * 0.03f);

            // Film Grain
            float grain = (rand_float(rand_state) - 0.5f) * 0.045f;
            c.r += grain;
            c.g += grain;
            c.b += grain;

            fb.pixels[idx] = c;
        }
    }
}

// Master Render function for any frame N
void render_frame(int frame_idx, FrameBuffer& fb) {
    float t = frame_idx / static_cast<float>(FPS);
    uint32_t prng = 0x12345678 + frame_idx * 179424673;

    fb.clear(Color(0.015f, 0.02f, 0.03f));

    // Determine Scene and Director parameters
    Camera cam;
    BoyPose boy;
    boy.wind = t;
    float well_x = 750.0f;
    float shadow_rise = 0.0f;
    float shadow_reach = 0.0f;
    bool shadow_visible = false;
    float bucket_sway = t * 1.5f;
    float ripple_time = 0.0f;
    bool door_open = false;
    bool eyes_in_window = false;
    float fade_to_black = 0.0f;

    // Lightning Flash calculation (t=40 and t=63)
    float lightning = 0.0f;
    if (t >= 40.0f && t < 40.45f) {
        lightning = std::exp(-(t - 40.0f) * 8.0f);
    } else if (t >= 63.0f && t < 63.50f) {
        lightning = std::exp(-(t - 63.0f) * 7.5f);
    }

    // Camera shake during thunder and knocks
    if (lightning > 0.05f) {
        cam.shake = lightning * 12.0f;
    }
    float knock_check[] = {14.0f, 15.0f, 16.0f, 27.0f, 28.0f, 29.0f, 73.0f};
    for (float kt : knock_check) {
        if (t >= kt && t < kt + 0.20f) {
            cam.shake = (1.0f - (t - kt) / 0.20f) * 8.0f;
        }
    }

    // =====================================================================
    // 6 Cinematic Shots Timeline
    // =====================================================================
    if (t < 12.0f) {
        // Scene 1 (0-12s): Boy walks through rainy alley toward right. Camera tracks.
        float progress = t / 12.0f;
        boy.pos.x = lerp(120.0f, 850.0f, progress);
        boy.pos.y = 1050.0f;
        boy.walk_cycle = t * 6.5f;
        boy.scale = 1.60f;
        boy.eye_look_x = 0.4f;

        cam.pos.x = boy.pos.x - 300.0f;
        cam.pos.y = 0.0f;

    } else if (t < 24.0f) {
        // Scene 2 (12-24s): He stops, hears knocks (sharp head turn at 14s), points to well, steps back
        boy.pos.x = 420.0f;
        boy.pos.y = 1050.0f;
        boy.scale = 1.73f;
        cam.pos.x = 220.0f;

        if (t >= 14.0f) {
            boy.head_turn = smoothstep(14.0f, 14.4f, t);
            boy.eye_look_x = 0.9f;
            boy.eye_look_y = -0.2f;
            boy.mouth_mode = 1; // scared open
        }
        if (t >= 17.0f && t < 21.0f) {
            boy.arm_point = smoothstep(17.0f, 17.6f, t);
        }
        if (t >= 20.0f) {
            // Steps back cautiously
            float step_back = smoothstep(20.0f, 23.5f, t) * 65.0f;
            boy.pos.x -= step_back;
            boy.walk_cycle = t * 3.5f;
            boy.mouth_mode = 1;
        }

    } else if (t < 38.0f) {
        // Scene 3 (24-38s): Slow approach to well, reaches hand, knocks at 27-29, shadow head rises at 36s with splash
        float apr = smoothstep(24.0f, 32.0f, t);
        boy.pos.x = lerp(260.0f, 520.0f, apr);
        boy.pos.y = 1050.0f;
        boy.scale = 1.73f;
        cam.pos.x = lerp(180.0f, 360.0f, (t - 24.0f) / 14.0f);

        if (t >= 24.0f && t < 32.0f) {
            boy.walk_cycle = t * 4.2f;
        }
        if (t >= 31.0f) {
            boy.arm_reach = smoothstep(31.0f, 34.0f, t);
        }
        if (t >= 27.0f && t <= 29.5f) {
            bucket_sway = t * 4.0f;
            ripple_time = (t - 27.0f);
        }
        if (t >= 36.0f) {
            // Shadow head emerges at 36s
            shadow_visible = true;
            shadow_rise = smoothstep(36.0f, 38.0f, t) * 0.35f;
            ripple_time = (t - 36.0f) * 2.0f;
            boy.mouth_mode = 2; // scream
            boy.cower = smoothstep(36.0f, 37.0f, t);
        }

    } else if (t < 52.0f) {
        // Scene 4 (38-52s): Shadow figure rises tall unfolding long arms, lightning at 40s, boy cowers / covers ears
        shadow_visible = true;
        shadow_rise = 0.35f + smoothstep(38.0f, 44.0f, t) * 0.65f;
        shadow_reach = smoothstep(42.0f, 48.0f, t);

        boy.pos.x = 390.0f;
        boy.pos.y = 1050.0f;
        boy.scale = 1.63f;
        boy.facing_left = false;
        boy.cover_ears = smoothstep(38.5f, 40.5f, t);
        boy.cower = 0.85f;
        boy.mouth_mode = 2; // terrified scream

        cam.pos.x = 190.0f + std::sin(t * 0.8f) * 12.0f;

    } else if (t < 66.0f) {
        // Scene 5 (52-66s): Fast dynamic chase! Boy running left-to-right, shadow gliding behind reaching, lightning at 63s
        float chase_scroll = (t - 52.0f) * 580.0f;
        cam.pos.x = chase_scroll;

        boy.pos.x = chase_scroll + 420.0f;
        boy.pos.y = 1050.0f;
        boy.scale = 1.68f;
        boy.run_cycle = t * 15.0f;
        boy.mouth_mode = 2;
        boy.eye_look_x = -0.8f; // looking back in sheer terror

        shadow_visible = true;
        shadow_rise = 1.0f;
        shadow_reach = 0.85f + 0.15f * std::sin(t * 8.0f);
        // Shadow glides behind
        well_x = -9999.0f; // well is left behind

    } else {
        // Scene 6 (66-75s): Boy reaches door, pushes in, door slams at 70s, eyes in window + knock at 73s, fade to black
        cam.pos.x = 180.0f;
        well_x = -9999.0f;

        if (t < 70.0f) {
            door_open = true;
            float run_in = smoothstep(66.0f, 69.5f, t);
            boy.pos.x = lerp(120.0f, 520.0f, run_in);
            boy.pos.y = 1050.0f;
            boy.scale = 1.60f;
            boy.run_cycle = (run_in < 0.95f) ? t * 12.0f : 0.0f;
            boy.mouth_mode = 2;
        } else {
            door_open = false; // Door slams shut at 70s!
            // Boy is inside behind the door
            boy.pos.x = -999.0f;
        }

        if (t >= 72.8f) {
            eyes_in_window = true;
        }
        if (t >= 73.5f) {
            fade_to_black = smoothstep(73.5f, 75.0f, t);
        }
    }

    // Apply camera shake
    if (cam.shake > 0.01f) {
        cam.pos.x += (rand_float(prng) - 0.5f) * cam.shake;
        cam.pos.y += (rand_float(prng) - 0.5f) * cam.shake;
    }

    // Blinking logic
    float blink_cycle = std::fmod(t, 3.8f);
    if (blink_cycle > 3.65f) {
        boy.eye_blink = 1.0f;
    }

    // Draw Parallax Alley Background
    draw_parallax_buildings(fb, cam.pos.x, cam.pos.y);

    // Draw Street Lamps
    draw_street_lamp(fb, 220.0f, 1050.0f, cam.pos.x);
    draw_street_lamp(fb, 880.0f, 1050.0f, cam.pos.x);
    draw_street_lamp(fb, 1540.0f, 1050.0f, cam.pos.x);
    draw_street_lamp(fb, 2200.0f, 1050.0f, cam.pos.x);

    // Draw Ground with wet reflections
    draw_ground(fb, cam.pos.x);

    // Draw Well (if in range)
    if (well_x > -1000.0f) {
        draw_well(fb, well_x, 1050.0f, cam.pos.x, bucket_sway, ripple_time);
    }

    // Draw Shadow Figure (either at well or chasing)
    if (shadow_visible) {
        float s_x = (t < 52.0f) ? well_x : (cam.pos.x + 120.0f);
        draw_shadow_figure(fb, s_x, 1050.0f, cam.pos.x, shadow_rise, shadow_reach, true);
    }

    // Draw Ending Door (Scene 6)
    if (t >= 66.0f) {
        draw_ending_door(fb, cam.pos.x, door_open, eyes_in_window);
    }

    // Draw Articulated Boy
    if (boy.pos.x > -500.0f) {
        draw_boy(fb, boy, cam.pos.x);
    }

    // Rain and Puddle Splashes
    draw_rain_and_splashes(fb, t, prng);

    // Post-Processing
    apply_post_processing(fb, t, lightning, prng);

    // Fade to Black
    if (fade_to_black > 0.0f) {
        float f = 1.0f - fade_to_black;
        for (auto& p : fb.pixels) {
            p = p * f;
        }
    }
}

} // namespace

// =========================================================================
// Main Entry Point & CLI Modes
// =========================================================================
int main(int argc, char** argv) {
    if (argc < 2) {
        std::cerr << "Usage:\n"
                  << "  " << argv[0] << " --video\n"
                  << "  " << argv[0] << " --frame N out.ppm\n"
                  << "  " << argv[0] << " --audio out.wav\n";
        return 1;
    }

    std::string mode = argv[1];

    if (mode == "--audio") {
        std::string wav_path = (argc >= 3) ? argv[2] : "out.wav";
        AudioSynth synth;
        synth.generate_wav(wav_path);
        return 0;
    }

    if (mode == "--frame") {
        if (argc < 4) {
            std::cerr << "Usage: " << argv[0] << " --frame N out.ppm\n";
            return 1;
        }
        int frame_num = std::stoi(argv[2]);
        std::string ppm_path = argv[3];

        FrameBuffer fb;
        render_frame(frame_num, fb);

        std::ofstream ppm(ppm_path, std::ios::binary);
        if (!ppm) {
            std::cerr << "Cannot open " << ppm_path << " for writing\n";
            return 1;
        }
        ppm << "P6\n" << WIDTH << " " << HEIGHT << "\n255\n";
        std::vector<uint8_t> rgb_bytes(WIDTH * HEIGHT * 3);
        for (size_t i = 0; i < fb.pixels.size(); ++i) {
            rgb_bytes[i * 3 + 0] = static_cast<uint8_t>(clamp(fb.pixels[i].r * 255.0f, 0.0f, 255.0f));
            rgb_bytes[i * 3 + 1] = static_cast<uint8_t>(clamp(fb.pixels[i].g * 255.0f, 0.0f, 255.0f));
            rgb_bytes[i * 3 + 2] = static_cast<uint8_t>(clamp(fb.pixels[i].b * 255.0f, 0.0f, 255.0f));
        }
        ppm.write(reinterpret_cast<const char*>(rgb_bytes.data()), rgb_bytes.size());
        return 0;
    }

    if (mode == "--video") {
        FrameBuffer fb;
        std::vector<uint8_t> rgb_bytes(WIDTH * HEIGHT * 3);

        for (int frame = 0; frame < TOTAL_FRAMES; ++frame) {
            render_frame(frame, fb);

            for (size_t i = 0; i < fb.pixels.size(); ++i) {
                rgb_bytes[i * 3 + 0] = static_cast<uint8_t>(clamp(fb.pixels[i].r * 255.0f, 0.0f, 255.0f));
                rgb_bytes[i * 3 + 1] = static_cast<uint8_t>(clamp(fb.pixels[i].g * 255.0f, 0.0f, 255.0f));
                rgb_bytes[i * 3 + 2] = static_cast<uint8_t>(clamp(fb.pixels[i].b * 255.0f, 0.0f, 255.0f));
            }
            std::cout.write(reinterpret_cast<const char*>(rgb_bytes.data()), rgb_bytes.size());
        }
        return 0;
    }

    std::cerr << "Unknown mode: " << mode << "\n";
    return 1;
}
