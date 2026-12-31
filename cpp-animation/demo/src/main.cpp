#include <iostream>
#include <vector>
#include <string>
#include <cmath>
#include <fstream>
#include <algorithm>
#include <thread>
#include <atomic>
#include <filesystem>
#include <cstring>
#include <cstdint>

namespace fs = std::filesystem;

// -----------------------------------------------------------------------------
// Constants & Color Definitions
// -----------------------------------------------------------------------------
constexpr int W = 720;
constexpr int H = 1280;
constexpr int FPS = 30;
constexpr int TOTAL_FRAMES = 420; // 14.0 seconds @ 30fps
constexpr float PI = 3.14159265358979323846f;
constexpr float TWO_PI = 6.28318530717958647692f;

struct Vec2 {
    float x, y;
};

struct Color {
    float r, g, b;

    constexpr Color() : r(0.f), g(0.f), b(0.f) {}
    constexpr Color(float r_, float g_, float b_) : r(r_), g(g_), b(b_) {}

    Color operator+(const Color& o) const { return Color(r + o.r, g + o.g, b + o.b); }
    Color operator-(const Color& o) const { return Color(r - o.r, g - o.g, b - o.b); }
    Color operator*(float s) const { return Color(r * s, g * s, b * s); }
    Color operator*(const Color& o) const { return Color(r * o.r, g * o.g, b * o.b); }
    Color& operator+=(const Color& o) { r += o.r; g += o.g; b += o.b; return *this; }
};

inline float clampf(float v, float min_v, float max_v) {
    return std::max(min_v, std::min(max_v, v));
}

inline float smoothstep(float edge0, float edge1, float x) {
    float t = clampf((x - edge0) / (edge1 - edge0), 0.0f, 1.0f);
    return t * t * (3.0f - 2.0f * t);
}

// Fast seeded hash for deterministic visuals
inline uint32_t hash_u32(uint32_t x) {
    x ^= x >> 16;
    x *= 0x7feb352dU;
    x ^= x >> 15;
    x *= 0x846ca68bU;
    x ^= x >> 16;
    return x;
}

inline float rand01(uint32_t& seed) {
    seed = hash_u32(seed);
    return static_cast<float>(seed & 0x00FFFFFF) / static_cast<float>(0x00FFFFFF);
}

// -----------------------------------------------------------------------------
// Framebuffer & 2D Rasterizer
// -----------------------------------------------------------------------------
struct Framebuffer {
    std::vector<Color> pixels;

    Framebuffer() : pixels(W * H, Color(0.f, 0.f, 0.f)) {}

    void clear(const Color& c) {
        std::fill(pixels.begin(), pixels.end(), c);
    }

    inline void blend_pixel(int x, int y, const Color& c, float alpha) {
        if (x < 0 || x >= W || y < 0 || y >= H) return;
        int idx = y * W + x;
        pixels[idx] = pixels[idx] * (1.0f - alpha) + c * alpha;
    }

    inline void add_pixel(int x, int y, const Color& c) {
        if (x < 0 || x >= W || y < 0 || y >= H) return;
        int idx = y * W + x;
        pixels[idx] += c;
    }

    void draw_line(float x0, float y0, float x1, float y1, const Color& c, float thickness = 1.0f, float alpha = 1.0f) {
        float dx = x1 - x0;
        float dy = y1 - y0;
        float len = std::sqrt(dx * dx + dy * dy);
        if (len < 1e-4f) return;
        int steps = static_cast<int>(len * 1.5f) + 1;
        float step_x = dx / steps;
        float step_y = dy / steps;
        float rad = thickness * 0.5f;
        int irad = static_cast<int>(std::ceil(rad));

        for (int i = 0; i <= steps; ++i) {
            float cx = x0 + step_x * i;
            float cy = y0 + step_y * i;
            int min_x = std::max(0, static_cast<int>(cx - irad));
            int max_x = std::min(W - 1, static_cast<int>(cx + irad));
            int min_y = std::max(0, static_cast<int>(cy - irad));
            int max_y = std::min(H - 1, static_cast<int>(cy + irad));
            for (int py = min_y; py <= max_y; ++py) {
                for (int px = min_x; px <= max_x; ++px) {
                    float d2 = (px - cx) * (px - cx) + (py - cy) * (py - cy);
                    if (d2 <= rad * rad) {
                        float a = (1.0f - std::sqrt(d2) / (rad + 0.5f)) * alpha;
                        if (a > 0.0f) blend_pixel(px, py, c, clampf(a, 0.0f, 1.0f));
                    }
                }
            }
        }
    }

    void fill_rect(int rx, int ry, int rw, int rh, const Color& c, float alpha = 1.0f) {
        int x_start = std::max(0, rx);
        int x_end = std::min(W, rx + rw);
        int y_start = std::max(0, ry);
        int y_end = std::min(H, ry + rh);
        for (int y = y_start; y < y_end; ++y) {
            for (int x = x_start; x < x_end; ++x) {
                blend_pixel(x, y, c, alpha);
            }
        }
    }

    void fill_polygon(const std::vector<Vec2>& pts, const Color& c, float alpha = 1.0f) {
        if (pts.size() < 3) return;
        float min_y = pts[0].y, max_y = pts[0].y;
        for (const auto& p : pts) {
            min_y = std::min(min_y, p.y);
            max_y = std::max(max_y, p.y);
        }
        int y_start = std::max(0, static_cast<int>(std::floor(min_y)));
        int y_end = std::min(H - 1, static_cast<int>(std::ceil(max_y)));

        std::vector<float> node_x;
        node_x.reserve(pts.size());

        for (int y = y_start; y <= y_end; ++y) {
            node_x.clear();
            float fy = static_cast<float>(y) + 0.5f;
            size_t n = pts.size();
            for (size_t i = 0, j = n - 1; i < n; j = i++) {
                if ((pts[i].y < fy && pts[j].y >= fy) || (pts[j].y < fy && pts[i].y >= fy)) {
                    float t = (fy - pts[i].y) / (pts[j].y - pts[i].y);
                    node_x.push_back(pts[i].x + t * (pts[j].x - pts[i].x));
                }
            }
            std::sort(node_x.begin(), node_x.end());
            for (size_t i = 0; i + 1 < node_x.size(); i += 2) {
                int x0 = std::max(0, static_cast<int>(std::floor(node_x[i])));
                int x1 = std::min(W - 1, static_cast<int>(std::ceil(node_x[i + 1])));
                for (int x = x0; x <= x1; ++x) {
                    blend_pixel(x, y, c, alpha);
                }
            }
        }
    }

    void fill_ellipse(float cx, float cy, float rx, float ry, const Color& c, float alpha = 1.0f) {
        if (rx <= 0.5f || ry <= 0.5f) return;
        int x0 = std::max(0, static_cast<int>(cx - rx - 1));
        int x1 = std::min(W - 1, static_cast<int>(cx + rx + 1));
        int y0 = std::max(0, static_cast<int>(cy - ry - 1));
        int y1 = std::min(H - 1, static_cast<int>(cy + ry + 1));
        float inv_rx2 = 1.0f / (rx * rx);
        float inv_ry2 = 1.0f / (ry * ry);

        for (int y = y0; y <= y1; ++y) {
            float dy2 = (y - cy) * (y - cy) * inv_ry2;
            if (dy2 > 1.0f) continue;
            for (int x = x0; x <= x1; ++x) {
                float dist2 = (x - cx) * (x - cx) * inv_rx2 + dy2;
                if (dist2 <= 1.0f) {
                    float edge = 1.0f - std::sqrt(dist2);
                    float a = clampf(edge * 2.0f, 0.0f, 1.0f) * alpha;
                    blend_pixel(x, y, c, a);
                }
            }
        }
    }

    void draw_ellipse_ring(float cx, float cy, float rx, float ry, float thickness, const Color& c, float alpha = 1.0f) {
        int x0 = std::max(0, static_cast<int>(cx - rx - thickness - 1));
        int x1 = std::min(W - 1, static_cast<int>(cx + rx + thickness + 1));
        int y0 = std::max(0, static_cast<int>(cy - ry - thickness - 1));
        int y1 = std::min(H - 1, static_cast<int>(cy + ry + thickness + 1));

        for (int y = y0; y <= y1; ++y) {
            float dy = (y - cy);
            for (int x = x0; x <= x1; ++x) {
                float dx = (x - cx);
                float dist = std::sqrt((dx * dx) / (rx * rx) + (dy * dy) / (ry * ry));
                float delta = std::abs(dist - 1.0f) * rx;
                if (delta < thickness) {
                    float a = (1.0f - delta / thickness) * alpha;
                    blend_pixel(x, y, c, a);
                }
            }
        }
    }

    void add_radial_glow(float cx, float cy, float radius, const Color& c, float intensity) {
        int x0 = std::max(0, static_cast<int>(cx - radius));
        int x1 = std::min(W - 1, static_cast<int>(cx + radius));
        int y0 = std::max(0, static_cast<int>(cy - radius));
        int y1 = std::min(H - 1, static_cast<int>(cy + radius));
        float inv_r = 1.0f / radius;

        for (int y = y0; y <= y1; ++y) {
            float dy = (y - cy) * inv_r;
            float dy2 = dy * dy;
            if (dy2 >= 1.0f) continue;
            for (int x = x0; x <= x1; ++x) {
                float dx = (x - cx) * inv_r;
                float d2 = dx * dx + dy2;
                if (d2 < 1.0f) {
                    float d = std::sqrt(d2);
                    float falloff = std::exp(-d * 3.5f) * (1.0f - d);
                    add_pixel(x, y, c * (falloff * intensity));
                }
            }
        }
    }
};

// -----------------------------------------------------------------------------
// Scene Rendering Logic
// -----------------------------------------------------------------------------
void render_scene(Framebuffer& fb, int frame) {
    float t = frame / static_cast<float>(FPS);

    // Timing events
    // 0-3.5: walk
    // 3.6: knock1 (stop)
    // 5.0: knock2 (step back)
    // 6.6: knock3 (lamp flicker)
    // 7.0-10.5: figure rises
    // 10.5: eyes open
    // 10.8: lightning flash
    // 11.0-13.0: boy runs
    // 12.8: final knock
    // 13.4-14.0: fade out

    // Camera shake calculation
    float shake_x = 0.0f;
    float shake_y = 0.0f;
    auto add_shake = [&](float event_t, float intensity, float decay) {
        if (t >= event_t) {
            float dt = t - event_t;
            float env = std::exp(-decay * dt) * intensity;
            shake_x += std::sin(dt * 45.0f) * env;
            shake_y += std::cos(dt * 38.0f) * env;
        }
    };
    add_shake(3.6f, 3.5f, 6.0f);
    add_shake(5.0f, 5.0f, 5.0f);
    add_shake(6.6f, 7.0f, 4.0f);
    add_shake(12.8f, 18.0f, 7.0f);

    // Camera slow push-in & pan toward the well
    float cam_zoom = 1.0f + 0.12f * (t / 14.0f);
    if (t >= 12.8f) {
        cam_zoom += (t - 12.8f) * 0.15f; // violent push on final knock
    }
    float cam_pan_x = (t / 14.0f) * 45.0f + shake_x;
    float cam_pan_y = (t / 14.0f) * 15.0f + shake_y;

    auto project = [&](float x, float y) -> Vec2 {
        float cx = W * 0.5f;
        float cy = H * 0.55f;
        return Vec2{ (x - cx) * cam_zoom + cx - cam_pan_x, (y - cy) * cam_zoom + cy - cam_pan_y };
    };

    // Lightning Flash intensity
    float lightning = 0.0f;
    if (t >= 10.8f && t < 11.5f) {
        float lt = t - 10.8f;
        if (lt < 0.06f) lightning = lt / 0.06f;
        else if (lt < 0.12f) lightning = 0.6f + 0.4f * std::sin((lt - 0.06f) * 60.0f);
        else lightning = std::exp(-(lt - 0.12f) * 5.0f);
    }
    lightning = clampf(lightning, 0.0f, 1.0f);

    // Lamp flicker calculation
    float lamp_flicker = 1.0f;
    if (t >= 6.5f && t < 7.6f) {
        float ft = (t - 6.5f) * 30.0f;
        lamp_flicker = 0.35f + 0.65f * std::abs(std::sin(ft * 1.7f) * std::cos(ft * 3.1f));
        if (std::fmod(ft, 4.0f) < 1.2f) lamp_flicker *= 0.2f;
    } else if (t >= 12.7f && t < 13.3f) {
        float ft = (t - 12.7f) * 40.0f;
        lamp_flicker = 0.2f + 0.8f * std::abs(std::sin(ft * 2.3f));
    } else {
        lamp_flicker = 0.95f + 0.05f * std::sin(t * 12.0f);
    }

    // Sky & Background
    Color sky_top = Color(0.05f, 0.09f, 0.14f) + Color(0.45f, 0.55f, 0.7f) * (lightning * 0.85f);
    Color sky_bot = Color(0.10f, 0.15f, 0.20f) + Color(0.6f, 0.7f, 0.85f) * (lightning * 0.95f);
    for (int y = 0; y < H; ++y) {
        float factor = static_cast<float>(y) / static_cast<float>(H);
        Color c = sky_top * (1.0f - factor) + sky_bot * factor;
        for (int x = 0; x < W; ++x) {
            fb.pixels[y * W + x] = c;
        }
    }

    // Pale Moon through fog
    Vec2 moon_pos = project(W * 0.52f, H * 0.18f);
    fb.fill_ellipse(moon_pos.x, moon_pos.y, 42.0f * cam_zoom, 42.0f * cam_zoom, Color(0.75f, 0.85f, 0.95f), 0.35f);
    fb.add_radial_glow(moon_pos.x, moon_pos.y, 160.0f * cam_zoom, Color(0.4f, 0.55f, 0.7f), 0.3f);

    // Vanishing Point & Alley Geometry
    float vp_x = W * 0.49f;
    float vp_y = H * 0.46f;
    Vec2 p_vp = project(vp_x, vp_y);

    // Left Building
    Vec2 lb_top_left = project(-100.0f, -50.0f);
    Vec2 lb_top_right = project(260.0f, 220.0f);
    Vec2 lb_bot_right = p_vp;
    Vec2 lb_bot_left = project(-120.0f, 960.0f);
    Color wall_left_col = Color(0.13f, 0.15f, 0.17f) + Color(0.4f, 0.45f, 0.55f) * (lightning * 0.75f);
    fb.fill_polygon({ lb_top_left, lb_top_right, lb_bot_right, lb_bot_left }, wall_left_col, 1.0f);

    // Right Building
    Vec2 rb_top_left = project(460.0f, 220.0f);
    Vec2 rb_top_right = project(W + 100.0f, -50.0f);
    Vec2 rb_bot_right = project(W + 120.0f, 960.0f);
    Vec2 rb_bot_left = p_vp;
    Color wall_right_col = Color(0.11f, 0.13f, 0.15f) + Color(0.38f, 0.43f, 0.52f) * (lightning * 0.75f);
    fb.fill_polygon({ rb_top_left, rb_top_right, rb_bot_right, rb_bot_left }, wall_right_col, 1.0f);

    // Brick detailing & Lit windows on Left Building
    {
        // Window 1 on left wall
        Vec2 w1_a = project(70.0f, 290.0f);
        Vec2 w1_b = project(140.0f, 320.0f);
        Vec2 w1_c = project(140.0f, 440.0f);
        Vec2 w1_d = project(70.0f, 420.0f);
        Color win_glow = Color(0.75f, 0.55f, 0.22f) * (0.85f + 0.15f * std::sin(t * 2.0f));
        fb.fill_polygon({ w1_a, w1_b, w1_c, w1_d }, win_glow, 0.9f);
        fb.add_radial_glow((w1_a.x + w1_b.x) * 0.5f, (w1_a.y + w1_c.y) * 0.5f, 70.0f, Color(0.8f, 0.5f, 0.2f), 0.35f);
    }

    // Windows on Right Building
    {
        Vec2 w2_a = project(560.0f, 330.0f);
        Vec2 w2_b = project(630.0f, 300.0f);
        Vec2 w2_c = project(630.0f, 410.0f);
        Vec2 w2_d = project(560.0f, 430.0f);
        Color win_glow2 = Color(0.4f, 0.35f, 0.25f);
        fb.fill_polygon({ w2_a, w2_b, w2_c, w2_d }, win_glow2, 0.8f);
    }

    // Ground / Wet Cobblestones
    Vec2 g_tl = p_vp;
    Vec2 g_bl = project(-150.0f, H + 100.0f);
    Vec2 g_br = project(W + 150.0f, H + 100.0f);
    Color ground_base = Color(0.08f, 0.10f, 0.12f) + Color(0.45f, 0.52f, 0.65f) * (lightning * 0.9f);
    fb.fill_polygon({ lb_bot_left, p_vp, rb_bot_right, g_br, g_bl }, ground_base, 1.0f);

    // Cobblestone perspective lines
    for (int i = -10; i <= 10; ++i) {
        float gx = vp_x + i * 90.0f;
        Vec2 p_end = project(gx, H + 80.0f);
        Color line_col = Color(0.015f, 0.02f, 0.025f) + Color(0.3f, 0.35f, 0.45f) * (lightning * 0.4f);
        fb.draw_line(p_vp.x, p_vp.y, p_end.x, p_end.y, line_col, 1.5f, 0.6f);
    }
    // Horizontal cobblestone rings
    for (float gy = 0.5f; gy < 1.0f; gy += 0.035f) {
        float screen_y = p_vp.y + (H - p_vp.y) * (gy - 0.46f) / 0.54f;
        float half_w = (screen_y - p_vp.y) * 0.9f;
        fb.draw_line(p_vp.x - half_w, screen_y, p_vp.x + half_w, screen_y, Color(0.02f, 0.025f, 0.035f), 1.2f, 0.5f);
    }

    // Street Lamp on Left Wall
    Vec2 lamp_bracket_base = project(180.0f, 480.0f);
    Vec2 lamp_pos = project(245.0f, 490.0f);
    Color iron_col = Color(0.01f, 0.01f, 0.02f);
    fb.draw_line(lamp_bracket_base.x, lamp_bracket_base.y, lamp_pos.x, lamp_pos.y, iron_col, 4.0f * cam_zoom);
    fb.draw_line(lamp_pos.x, lamp_pos.y, lamp_pos.x, lamp_pos.y - 20.0f * cam_zoom, iron_col, 3.0f * cam_zoom);
    // Lamp glass and warm light
    Color lamp_amber = Color(1.0f, 0.72f, 0.25f) * lamp_flicker;
    fb.fill_ellipse(lamp_pos.x, lamp_pos.y, 9.0f * cam_zoom, 14.0f * cam_zoom, lamp_amber, 0.95f);
    fb.fill_ellipse(lamp_pos.x, lamp_pos.y, 4.0f * cam_zoom, 7.0f * cam_zoom, Color(1.0f, 0.95f, 0.8f) * lamp_flicker, 1.0f);
    // Radial glow of the lamp
    fb.add_radial_glow(lamp_pos.x, lamp_pos.y, 280.0f * cam_zoom, Color(1.0f, 0.65f, 0.2f), 1.4f * lamp_flicker);
    fb.add_radial_glow(lamp_pos.x, lamp_pos.y, 90.0f * cam_zoom, Color(1.0f, 0.85f, 0.5f), 2.2f * lamp_flicker);

    // Wet Ground Reflections (Vertical streaks of amber lamp, sky & lightning)
    {
        float ref_top = p_vp.y + 40.0f;
        float lamp_proj_x = lamp_pos.x;
        for (int y = static_cast<int>(ref_top); y < H; ++y) {
            float depth_norm = (y - ref_top) / (H - ref_top);
            float streak_w = (18.0f + depth_norm * 45.0f) * cam_zoom;
            float streak_alpha = (0.22f + 0.15f * depth_norm) * lamp_flicker;
            // Broken puddle noise effect
            float noise = std::sin(y * 0.35f + t * 4.0f) * std::cos(y * 0.18f);
            if (noise > -0.2f) {
                fb.fill_ellipse(lamp_proj_x + noise * 6.0f, static_cast<float>(y), streak_w * (0.6f + 0.4f * noise), 2.0f,
                                lamp_amber * (0.8f + 0.2f * noise), streak_alpha * 0.4f);
            }
        }
    }

    // Puddles on the alley ground
    struct Puddle {
        float x, y, rx, ry;
    };
    Puddle puddles[] = {
        { 260.0f, 850.0f, 130.0f, 42.0f },
        { 480.0f, 960.0f, 150.0f, 48.0f },
        { 340.0f, 690.0f, 80.0f, 22.0f },
        { 210.0f, 1100.0f, 180.0f, 55.0f },
        { 530.0f, 750.0f, 95.0f, 28.0f }
    };
    for (const auto& pud : puddles) {
        Vec2 pp = project(pud.x, pud.y);
        Color pud_col = Color(0.04f, 0.07f, 0.1f) + Color(0.5f, 0.6f, 0.75f) * (lightning * 0.8f);
        fb.fill_ellipse(pp.x, pp.y, pud.rx * cam_zoom, pud.ry * cam_zoom, pud_col, 0.75f);
        // Lamp reflection in puddle if aligned
        float dx = std::abs(pp.x - lamp_pos.x);
        if (dx < pud.rx * 1.5f) {
            fb.fill_ellipse(lamp_pos.x, pp.y, 25.0f * cam_zoom, pud.ry * 0.5f * cam_zoom, lamp_amber, 0.5f * lamp_flicker);
        }
        // Concentric Rain Rings in puddles
        for (int ring = 0; ring < 3; ++ring) {
            float phase = std::fmod(t * 1.8f + ring * 0.33f + pud.x * 0.05f, 1.0f);
            float current_r = phase * pud.rx * 0.7f * cam_zoom;
            float ring_alpha = (1.0f - phase) * 0.45f;
            fb.draw_ellipse_ring(pp.x + (ring - 1) * 20.0f, pp.y + (ring - 1) * 6.0f,
                                 current_r, current_r * (pud.ry / pud.rx), 1.2f,
                                 Color(0.6f, 0.75f, 0.9f) + lamp_amber * 0.3f, ring_alpha);
        }
    }

    // -------------------------------------------------------------------------
    // The Stone Well (Right of Centre)
    // -------------------------------------------------------------------------
    Vec2 well_base = project(500.0f, 815.0f);
    float well_scale = cam_zoom * 2.25f;
    float well_w = 95.0f * well_scale;
    float well_h = 75.0f * well_scale;

    // Well stone base polygon
    Color well_stone = Color(0.20f, 0.23f, 0.26f) + Color(0.35f, 0.4f, 0.48f) * (lightning * 0.8f);
    Color well_dark = Color(0.015f, 0.018f, 0.022f);
    Vec2 wb_p0 = { well_base.x - well_w * 0.5f, well_base.y };
    Vec2 wb_p1 = { well_base.x + well_w * 0.5f, well_base.y };
    Vec2 wb_p2 = { well_base.x + well_w * 0.48f, well_base.y + well_h };
    Vec2 wb_p3 = { well_base.x - well_w * 0.48f, well_base.y + well_h };
    fb.fill_polygon({ wb_p0, wb_p1, wb_p2, wb_p3 }, well_stone, 1.0f);
    // Well stone texture bands
    for (int b = 1; b <= 3; ++b) {
        float by = well_base.y + well_h * (b * 0.25f);
        fb.draw_line(well_base.x - well_w * 0.48f, by, well_base.x + well_w * 0.48f, by, well_dark, 2.0f);
    }

    // Well inner dark opening
    fb.fill_ellipse(well_base.x, well_base.y, well_w * 0.48f, 22.0f * well_scale, Color(0.005f, 0.005f, 0.008f), 1.0f);

    // Wooden Posts
    float post_h = 135.0f * well_scale;
    float post_left_x = well_base.x - well_w * 0.42f;
    float post_right_x = well_base.x + well_w * 0.42f;
    Color wood_col = Color(0.045f, 0.035f, 0.03f) + Color(0.3f, 0.35f, 0.4f) * (lightning * 0.6f);
    fb.draw_line(post_left_x, well_base.y + 10.0f, post_left_x, well_base.y - post_h, wood_col, 7.0f * well_scale);
    fb.draw_line(post_right_x, well_base.y + 10.0f, post_right_x, well_base.y - post_h, wood_col, 7.0f * well_scale);
    // Cross beam
    fb.draw_line(post_left_x - 5.0f, well_base.y - post_h + 10.0f, post_right_x + 5.0f, well_base.y - post_h + 10.0f, wood_col, 6.0f * well_scale);

    // Well Roof (Little wooden gable roof)
    Vec2 roof_peak = { well_base.x, well_base.y - post_h - 40.0f * well_scale };
    Vec2 roof_l = { well_base.x - well_w * 0.62f, well_base.y - post_h + 8.0f };
    Vec2 roof_r = { well_base.x + well_w * 0.62f, well_base.y - post_h + 8.0f };
    Color roof_col = Color(0.035f, 0.028f, 0.025f) + Color(0.35f, 0.4f, 0.45f) * (lightning * 0.7f);
    fb.fill_polygon({ roof_l, roof_peak, roof_r }, roof_col, 1.0f);
    // Roof ridge line
    fb.draw_line(roof_l.x, roof_l.y, roof_peak.x, roof_peak.y, Color(0.015f, 0.01f, 0.01f), 3.0f);
    fb.draw_line(roof_peak.x, roof_peak.y, roof_r.x, roof_r.y, Color(0.015f, 0.01f, 0.01f), 3.0f);

    // Rope and swaying bucket
    float sway = std::sin(t * 2.8f) * 6.0f;
    Vec2 rope_top = { well_base.x, well_base.y - post_h + 10.0f };
    Vec2 bucket_pos = { well_base.x + sway, well_base.y - 28.0f * well_scale };
    fb.draw_line(rope_top.x, rope_top.y, bucket_pos.x, bucket_pos.y, Color(0.2f, 0.18f, 0.14f), 1.8f);
    fb.fill_rect(static_cast<int>(bucket_pos.x - 7.0f * well_scale), static_cast<int>(bucket_pos.y),
                 static_cast<int>(14.0f * well_scale), static_cast<int>(16.0f * well_scale),
                 Color(0.04f, 0.035f, 0.03f), 1.0f);

    // -------------------------------------------------------------------------
    // The Tall Shadow Figure (Rises out of the well after 3rd knock)
    // -------------------------------------------------------------------------
    if (t >= 7.0f) {
        float rise_progress = smoothstep(7.0f, 10.5f, t);
        float figure_height = rise_progress * 130.0f * well_scale;
        float fig_x = well_base.x + 2.0f;
        float fig_base_y = well_base.y - 4.0f;
        float fig_head_y = fig_base_y - figure_height;

        Color fig_col = Color(0.008f, 0.008f, 0.012f);
        if (lightning > 0.05f) {
            // Lightning reveals horrifying gaunt silhouette and skeletal details
            fig_col = Color(0.12f, 0.14f, 0.18f) * (1.0f + lightning * 1.5f);
        }

        // Figure torso / creeping tendrils rising from well
        Vec2 ft0 = { fig_x - 22.0f * well_scale, fig_base_y };
        Vec2 ft1 = { fig_x + 22.0f * well_scale, fig_base_y };
        Vec2 ft2 = { fig_x + 15.0f * well_scale, fig_head_y + 35.0f * well_scale };
        Vec2 ft3 = { fig_x - 15.0f * well_scale, fig_head_y + 35.0f * well_scale };
        fb.fill_polygon({ ft0, ft1, ft2, ft3 }, fig_col, 0.95f);

        // Wispy elongated neck and head
        float head_rx = 11.0f * well_scale;
        float head_ry = 18.0f * well_scale;
        fb.fill_ellipse(fig_x, fig_head_y + 16.0f * well_scale, head_rx, head_ry, fig_col, 0.98f);

        // Long crooked limbs grasping well edge
        if (rise_progress > 0.3f) {
            float arm_reach = (rise_progress - 0.3f) / 0.7f;
            Vec2 elbow_l = { fig_x - 32.0f * well_scale, fig_head_y + 55.0f * well_scale };
            Vec2 hand_l = { well_base.x - well_w * 0.35f, well_base.y - 2.0f + (1.0f - arm_reach) * 15.0f };
            fb.draw_line(ft3.x, ft3.y, elbow_l.x, elbow_l.y, fig_col, 4.0f * well_scale);
            fb.draw_line(elbow_l.x, elbow_l.y, hand_l.x, hand_l.y, fig_col, 3.5f * well_scale);

            Vec2 elbow_r = { fig_x + 30.0f * well_scale, fig_head_y + 52.0f * well_scale };
            Vec2 hand_r = { well_base.x + well_w * 0.32f, well_base.y - 2.0f + (1.0f - arm_reach) * 15.0f };
            fb.draw_line(ft2.x, ft2.y, elbow_r.x, elbow_r.y, fig_col, 4.0f * well_scale);
            fb.draw_line(elbow_r.x, elbow_r.y, hand_r.x, hand_r.y, fig_col, 3.5f * well_scale);
        }

        // Two Pale Glowing Eyes (open at t = 10.5)
        if (t >= 10.5f) {
            float eye_open = smoothstep(10.5f, 10.75f, t);
            float eye_y = fig_head_y + 14.0f * well_scale;
            float eye_spacing = 5.5f * well_scale;
            Color eye_col = Color(0.85f, 0.95f, 1.0f);
            float er = 2.2f * well_scale * eye_open;
            fb.fill_ellipse(fig_x - eye_spacing, eye_y, er, er * 1.3f, eye_col, 1.0f);
            fb.fill_ellipse(fig_x + eye_spacing, eye_y, er, er * 1.3f, eye_col, 1.0f);
            // Eye glare / glow
            fb.add_radial_glow(fig_x - eye_spacing, eye_y, 16.0f, Color(0.6f, 0.8f, 1.0f), 0.7f * eye_open);
            fb.add_radial_glow(fig_x + eye_spacing, eye_y, 16.0f, Color(0.6f, 0.8f, 1.0f), 0.7f * eye_open);
        }
    }

    // -------------------------------------------------------------------------
    // The Boy with Red Scarf
    // -------------------------------------------------------------------------
    // Position timeline
    float boy_scene_x = 0.0f;
    float boy_scene_y = 1020.0f;
    float boy_scale = 3.1f;
    float walk_cycle = 0.0f;
    bool facing_right = true;
    float head_turn = 0.0f;
    float arm_raise = 0.0f;

    if (t < 3.6f) {
        // Walking into alley from left
        float walk_t = t / 3.6f;
        boy_scene_x = 60.0f + walk_t * 160.0f;
        walk_cycle = t * 7.5f;
    } else if (t < 5.0f) {
        // Stopped at Knock 1
        boy_scene_x = 220.0f;
        head_turn = smoothstep(3.6f, 4.2f, t); // head turns toward well
    } else if (t < 6.6f) {
        // Steps back at Knock 2, raises hand
        float step_back = smoothstep(5.0f, 5.8f, t);
        boy_scene_x = 220.0f - step_back * 35.0f;
        arm_raise = smoothstep(5.0f, 6.0f, t);
        head_turn = 1.0f;
    } else if (t < 11.0f) {
        // Frozen, trembling at Knock 3 and figure rising
        boy_scene_x = 185.0f;
        head_turn = 1.0f;
        arm_raise = 1.0f;
        if (t >= 10.8f) {
            // Lightning shock recoil
            boy_scene_x -= 12.0f;
            arm_raise = 1.3f;
        }
    } else {
        // Runs away toward camera left!
        facing_right = false;
        float run_t = (t - 11.0f);
        boy_scene_x = 185.0f - run_t * 220.0f;
        boy_scene_y = 1020.0f + run_t * 60.0f; // moving closer to camera
        boy_scale += run_t * 0.25f;
        walk_cycle = run_t * 16.0f;
    }

    Vec2 boy_pos = project(boy_scene_x, boy_scene_y);
    float bs = boy_scale * cam_zoom;

    // Boy's Shadow on wet ground
    fb.fill_ellipse(boy_pos.x, boy_pos.y + 2.0f, 26.0f * bs, 9.0f * bs, Color(0.01f, 0.015f, 0.02f), 0.7f);

    // Legs animation
    float leg_angle = std::sin(walk_cycle) * 22.0f;
    float leg_l_x = boy_pos.x - 5.0f * bs + std::sin(leg_angle * PI / 180.0f) * 16.0f * bs;
    float leg_r_x = boy_pos.x + 5.0f * bs - std::sin(leg_angle * PI / 180.0f) * 16.0f * bs;
    float foot_y = boy_pos.y;
    Color pants_col = Color(0.10f, 0.12f, 0.16f) + Color(0.3f, 0.35f, 0.45f) * (lightning * 0.7f);
    fb.draw_line(boy_pos.x - 4.0f * bs, boy_pos.y - 32.0f * bs, leg_l_x, foot_y, pants_col, 5.0f * bs);
    fb.draw_line(boy_pos.x + 4.0f * bs, boy_pos.y - 32.0f * bs, leg_r_x, foot_y, pants_col, 5.0f * bs);

    // Coat & Torso
    Color coat_col = Color(0.16f, 0.20f, 0.22f) + Color(0.35f, 0.4f, 0.5f) * (lightning * 0.75f);
    // Amber rim light on boy's back from the streetlamp
    float rim_strength = clampf((lamp_pos.x - boy_pos.x) / 100.0f, 0.0f, 1.0f);
    coat_col += lamp_amber * (rim_strength * 0.25f);

    Vec2 c_top_l = { boy_pos.x - 12.0f * bs, boy_pos.y - 65.0f * bs };
    Vec2 c_top_r = { boy_pos.x + 12.0f * bs, boy_pos.y - 65.0f * bs };
    Vec2 c_bot_r = { boy_pos.x + 16.0f * bs, boy_pos.y - 28.0f * bs };
    Vec2 c_bot_l = { boy_pos.x - 16.0f * bs, boy_pos.y - 28.0f * bs };
    fb.fill_polygon({ c_top_l, c_top_r, c_bot_r, c_bot_l }, coat_col, 1.0f);

    // Arms
    Color arm_col = coat_col * 0.9f;
    if (arm_raise > 0.01f) {
        // Raised defensive/pointing arm toward the well
        Vec2 hand_pos = { boy_pos.x + 28.0f * bs * arm_raise, boy_pos.y - (55.0f + 15.0f * arm_raise) * bs };
        fb.draw_line(boy_pos.x + 10.0f * bs, boy_pos.y - 60.0f * bs, hand_pos.x, hand_pos.y, arm_col, 4.5f * bs);
        // Small pale hand
        fb.fill_ellipse(hand_pos.x, hand_pos.y, 3.5f * bs, 3.5f * bs, Color(0.55f, 0.45f, 0.4f), 1.0f);
    } else {
        float arm_swing = std::cos(walk_cycle) * 14.0f * bs;
        fb.draw_line(boy_pos.x, boy_pos.y - 60.0f * bs, boy_pos.x - arm_swing, boy_pos.y - 35.0f * bs, arm_col, 4.0f * bs);
    }

    // Head and Cap
    float head_center_x = boy_pos.x + (facing_right ? head_turn * 3.0f * bs : -4.0f * bs);
    float head_center_y = boy_pos.y - 78.0f * bs;
    Color skin_col = Color(0.78f, 0.62f, 0.52f) + Color(0.3f, 0.35f, 0.4f) * (lightning * 0.6f);
    fb.fill_ellipse(head_center_x, head_center_y, 8.5f * bs, 10.5f * bs, skin_col, 1.0f);
    // Newsboy cap
    Color cap_col = Color(0.03f, 0.035f, 0.04f);
    fb.fill_ellipse(head_center_x, head_center_y - 6.0f * bs, 11.0f * bs, 6.0f * bs, cap_col, 1.0f);
    // Cap visor
    float visor_x = head_center_x + (facing_right ? 8.0f * bs : -8.0f * bs);
    fb.draw_line(head_center_x, head_center_y - 5.0f * bs, visor_x, head_center_y - 3.0f * bs, cap_col, 3.0f * bs);


    // Face detail: eyes, brows, nose, mouth, cheek light
    {
        Color eye_col = Color(0.03f,0.03f,0.04f);
        float ex = facing_right ? 3.2f*bs : -3.2f*bs;
        fb.fill_ellipse(head_center_x+ex-2.6f*bs, head_center_y+0.5f*bs, 1.1f*bs, 1.5f*bs, eye_col, 1.0f);
        fb.fill_ellipse(head_center_x+ex+2.6f*bs, head_center_y+0.5f*bs, 1.1f*bs, 1.5f*bs, eye_col, 1.0f);
        fb.draw_line(head_center_x+ex-3.6f*bs, head_center_y-2.6f*bs, head_center_x+ex-1.6f*bs, head_center_y-3.2f*bs, eye_col, 0.9f*bs);
        fb.draw_line(head_center_x+ex+1.6f*bs, head_center_y-3.2f*bs, head_center_x+ex+3.6f*bs, head_center_y-2.6f*bs, eye_col, 0.9f*bs);
        fb.draw_line(head_center_x+ex, head_center_y+1.5f*bs, head_center_x+ex+(facing_right?1.2f:-1.2f)*bs, head_center_y+4.0f*bs, Color(0.55f,0.38f,0.30f), 0.9f*bs);
        fb.draw_line(head_center_x+ex-2.2f*bs, head_center_y+6.2f*bs, head_center_x+ex+2.2f*bs, head_center_y+6.2f*bs, Color(0.35f,0.16f,0.14f), 1.0f*bs);
        fb.fill_ellipse(head_center_x+ex-5.0f*bs, head_center_y+4.5f*bs, 2.2f*bs, 1.4f*bs, Color(0.85f,0.45f,0.38f), 0.35f);
    }
    // Coat buttons and belt
    fb.draw_line(boy_pos.x, boy_pos.y-62.0f*bs, boy_pos.x, boy_pos.y-30.0f*bs, Color(0.05f,0.06f,0.07f), 1.2f*bs, 0.8f);
    for(int bi=0;bi<3;bi++) fb.fill_ellipse(boy_pos.x+3.0f*bs, boy_pos.y-(55.0f-bi*8.0f)*bs, 1.1f*bs, 1.1f*bs, Color(0.75f,0.62f,0.35f), 1.0f);
    // Iconic Red Scarf (Accent color, swaying in the wind & motion)
    Color scarf_col = Color(0.82f, 0.12f, 0.15f) + Color(0.3f, 0.15f, 0.15f) * lightning;
    // Scarf knot/wrap around neck
    fb.fill_ellipse(boy_pos.x, boy_pos.y - 67.0f * bs, 11.5f * bs, 6.5f * bs, scarf_col, 1.0f);

    // Trailing animated tail of the scarf
    float scarf_wind = std::sin(t * 8.0f) * 8.0f;
    float trail_dir = facing_right ? -1.0f : 1.0f;
    if (!facing_right) scarf_wind *= 1.8f; // blows back wildly when running

    Vec2 sc0 = { boy_pos.x + trail_dir * 5.0f * bs, boy_pos.y - 66.0f * bs };
    Vec2 sc1 = { boy_pos.x + trail_dir * (22.0f * bs) + scarf_wind, boy_pos.y - (62.0f * bs) + std::cos(t * 7.0f) * 4.0f };
    Vec2 sc2 = { boy_pos.x + trail_dir * (27.0f * bs) + scarf_wind * 1.5f, boy_pos.y - (56.0f * bs) + std::sin(t * 6.0f) * 6.0f };
    fb.draw_line(sc0.x, sc0.y, sc1.x, sc1.y, scarf_col, 3.2f * bs);
    fb.draw_line(sc1.x, sc1.y, sc2.x, sc2.y, scarf_col, 2.6f * bs);

    // Scarf reflection on wet ground
    if (boy_pos.y < H - 20) {
        fb.fill_ellipse(boy_pos.x, boy_pos.y + 14.0f * bs, 12.0f * bs, 3.0f * bs, scarf_col, 0.25f);
    }

    // -------------------------------------------------------------------------
    // Atmospheric Fog & Ambient Light Drift
    // -------------------------------------------------------------------------
    for (int y = static_cast<int>(H * 0.4f); y < static_cast<int>(H * 0.75f); y += 4) {
        float fog_alpha = 0.035f * std::sin((y * 0.02f) + t * 0.8f);
        if (fog_alpha > 0.0f) {
            Color fog_col = Color(0.12f, 0.18f, 0.24f) + Color(0.4f, 0.45f, 0.55f) * lightning;
            fb.fill_rect(0, y, W, 4, fog_col, fog_alpha);
        }
    }

    // -------------------------------------------------------------------------
    // Dynamic Slanted Rain Streaks & Ground Splashes
    // -------------------------------------------------------------------------
    uint32_t rain_seed = 1337 + frame * 617;
    int num_rain = 450;
    Color rain_color = Color(0.6f, 0.72f, 0.85f) * 0.55f + Color(0.5f, 0.6f, 0.7f) * (lightning * 0.8f);

    for (int r = 0; r < num_rain; ++r) {
        float rx = rand01(rain_seed) * (W + 200.0f) - 100.0f;
        float ry = rand01(rain_seed) * (H + 100.0f) - 50.0f;
        float len = 22.0f + rand01(rain_seed) * 26.0f;
        float slant_x = -5.0f - rand01(rain_seed) * 3.0f;

        // Illumination near streetlamp
        float dist_to_lamp = std::hypot(rx - lamp_pos.x, ry - lamp_pos.y);
        Color final_rain_col = rain_color;
        if (dist_to_lamp < 180.0f) {
            float glow_factor = (1.0f - dist_to_lamp / 180.0f) * lamp_flicker;
            final_rain_col += lamp_amber * (glow_factor * 0.85f);
        }

        fb.draw_line(rx, ry, rx + slant_x, ry + len, final_rain_col, 1.1f, 0.45f);

        // Small splash at ground level
        if (ry + len > p_vp.y && rand01(rain_seed) > 0.7f) {
            float sp_x = rx + slant_x;
            float sp_y = ry + len;
            fb.draw_line(sp_x, sp_y, sp_x - 3.0f, sp_y - 2.0f, final_rain_col, 0.9f, 0.35f);
            fb.draw_line(sp_x, sp_y, sp_x + 3.0f, sp_y - 2.0f, final_rain_col, 0.9f, 0.35f);
        }
    }

    // -------------------------------------------------------------------------
    // Post-Processing: Lighting Vignette, Film Grain, Tone Curve, Fade to Black
    // -------------------------------------------------------------------------
    float fade_black = 0.0f;
    if (t >= 13.4f) {
        fade_black = smoothstep(13.4f, 14.0f, t);
    }

    uint32_t grain_seed = 987654321U + frame * 99991U;

    float inv_hw = 1.0f / (W * 0.5f);
    float inv_hh = 1.0f / (H * 0.5f);

    for (int y = 0; y < H; ++y) {
        float ny = (y - H * 0.5f) * inv_hh;
        float ny2 = ny * ny;
        int row_idx = y * W;

        for (int x = 0; x < W; ++x) {
            float nx = (x - W * 0.5f) * inv_hw;
            float r2 = nx * nx + ny2;

            // Optical Vignette
            float vignette = clampf(1.0f - r2 * 0.22f, 0.0f, 1.0f);
            vignette = vignette * vignette;

            // Lightning global wash override
            if (lightning > 0.01f) {
                fb.pixels[row_idx + x] += Color(0.25f, 0.32f, 0.45f) * lightning;
            }

            // Apply vignette
            Color c = fb.pixels[row_idx + x] * vignette;

            // Film Grain
            float grain = (rand01(grain_seed) - 0.5f) * 0.045f;
            c.r += grain;
            c.g += grain;
            c.b += grain;

            // Cinematic Contrast & Color Grading (Teal-Cyan shadows, Warm Lamp highlights)
            c.r = std::pow(clampf(c.r, 0.0f, 2.0f), 1.1f);
            c.g = std::pow(clampf(c.g, 0.0f, 2.0f), 1.05f);
            c.b = std::pow(clampf(c.b, 0.0f, 2.0f), 1.02f);

            // Fade to black at end
            if (fade_black > 0.0f) {
                c = c * (1.0f - fade_black);
            }

            fb.pixels[row_idx + x] = c;
        }
    }
}

// -----------------------------------------------------------------------------
// Audio Synthesis (14s, 44100Hz, 16-bit mono WAV)
// -----------------------------------------------------------------------------
void generate_audio(const std::string& wav_filename) {
    constexpr int sample_rate = 44100;
    constexpr float duration = 14.0f;
    const size_t total_samples = static_cast<size_t>(sample_rate * duration);

    std::vector<float> buffer(total_samples, 0.0f);

    // Audio generation state variables
    float rain_lpf = 0.0f;
    float drone_phase1 = 0.0f;
    float drone_phase2 = 0.0f;
    uint32_t audio_rng = 424242;

    for (size_t i = 0; i < total_samples; ++i) {
        float t = i / static_cast<float>(sample_rate);

        // 1. Filtered Rain Noise (continuous pinkish noise with subtle gusts)
        float white = (rand01(audio_rng) * 2.0f - 1.0f);
        // Lowpass filter ~1.2kHz
        rain_lpf += (white - rain_lpf) * 0.12f;
        float wind_swell = 0.18f + 0.05f * std::sin(t * 0.8f) + 0.03f * std::sin(t * 2.1f);
        float rain_sample = rain_lpf * wind_swell;

        // 2. Low Ominous Drone (48Hz and 72Hz fifth)
        drone_phase1 += TWO_PI * 48.0f / sample_rate;
        drone_phase2 += TWO_PI * 72.0f / sample_rate;
        if (drone_phase1 > TWO_PI) drone_phase1 -= TWO_PI;
        if (drone_phase2 > TWO_PI) drone_phase2 -= TWO_PI;
        float drone_amp = 0.12f + 0.04f * std::sin(t * 0.5f);
        float drone_sample = (std::sin(drone_phase1) * 0.7f + std::sin(drone_phase2) * 0.3f) * drone_amp;

        // 3. Deep Knocks: t = 3.6, 5.0, 6.6, and 12.8
        auto compute_knock = [&](float knock_t, float pitch, float decay, float intensity) -> float {
            if (t >= knock_t) {
                float dt = t - knock_t;
                if (dt < 1.2f) {
                    float f = pitch * std::exp(-dt * 18.0f) + 42.0f;
                    float env = std::exp(-decay * dt);
                    // Sine thud + resonance tail
                    float thud = std::sin(TWO_PI * f * dt) * env;
                    // Wooden echo resonance
                    float res = std::sin(TWO_PI * (pitch * 0.65f) * dt) * std::exp(-dt * 8.0f) * 0.4f;
                    return (thud + res) * intensity;
                }
            }
            return 0.0f;
        };

        float knock_sample = 0.0f;
        knock_sample += compute_knock(3.6f, 110.0f, 12.0f, 0.75f);
        knock_sample += compute_knock(5.0f, 105.0f, 11.0f, 0.82f);
        knock_sample += compute_knock(6.6f, 98.0f, 9.0f, 0.92f);
        knock_sample += compute_knock(12.8f, 75.0f, 6.0f, 1.25f); // final violent deep knock

        // 4. Heartbeat Sound after t = 8.0s
        float heartbeat_sample = 0.0f;
        if (t >= 8.0f && t < 13.4f) {
            float hb_time = t - 8.0f;
            float beat_period = 0.72f; // ~83 bpm
            float cycle = std::fmod(hb_time, beat_period);
            float hb_vol = smoothstep(8.0f, 12.5f, t) * 0.45f;

            // Lub (first thump)
            if (cycle < 0.12f) {
                float tau = cycle;
                float env = std::sin(tau / 0.12f * PI);
                heartbeat_sample += std::sin(TWO_PI * 52.0f * tau) * env * hb_vol;
            }
            // Dub (second thump, slightly quieter)
            else if (cycle >= 0.16f && cycle < 0.26f) {
                float tau = cycle - 0.16f;
                float env = std::sin(tau / 0.10f * PI);
                heartbeat_sample += std::sin(TWO_PI * 62.0f * tau) * env * hb_vol * 0.75f;
            }
        }

        // 5. Thunder rumble at t = 10.9 (following lightning flash at 10.8)
        float thunder_sample = 0.0f;
        if (t >= 10.9f && t < 13.5f) {
            float dt = t - 10.9f;
            float th_white = (rand01(audio_rng) * 2.0f - 1.0f);
            float th_env = std::exp(-dt * 1.6f) * (0.8f + 0.2f * std::sin(dt * 15.0f));
            thunder_sample = th_white * th_env * 0.35f;
        }

        // Master mix
        float mix = rain_sample + drone_sample + knock_sample + heartbeat_sample + thunder_sample;

        // Fade out last 0.5s
        if (t >= 13.5f) {
            mix *= (1.0f - (t - 13.5f) / 0.5f);
        }

        // Soft saturation limiter to guarantee zero clipping
        buffer[i] = std::tanh(mix * 0.85f);
    }

    // Write binary 16-bit mono WAV file
    std::ofstream wav(wav_filename, std::ios::binary);
    if (!wav.is_open()) {
        std::cerr << "Error: cannot open audio file " << wav_filename << std::endl;
        return;
    }

    uint32_t subchunk2_size = static_cast<uint32_t>(total_samples * 2);
    uint32_t chunk_size = 36 + subchunk2_size;
    uint16_t audio_format = 1; // PCM
    uint16_t num_channels = 1;
    uint32_t byte_rate = sample_rate * num_channels * 2;
    uint16_t block_align = num_channels * 2;
    uint16_t bits_per_sample = 16;

    // RIFF Header
    wav.write("RIFF", 4);
    wav.write(reinterpret_cast<const char*>(&chunk_size), 4);
    wav.write("WAVE", 4);

    // fmt subchunk
    wav.write("fmt ", 4);
    uint32_t subchunk1_size = 16;
    wav.write(reinterpret_cast<const char*>(&subchunk1_size), 4);
    wav.write(reinterpret_cast<const char*>(&audio_format), 2);
    wav.write(reinterpret_cast<const char*>(&num_channels), 2);
    uint32_t sr = sample_rate;
    wav.write(reinterpret_cast<const char*>(&sr), 4);
    wav.write(reinterpret_cast<const char*>(&byte_rate), 4);
    wav.write(reinterpret_cast<const char*>(&block_align), 2);
    wav.write(reinterpret_cast<const char*>(&bits_per_sample), 2);

    // data subchunk
    wav.write("data", 4);
    wav.write(reinterpret_cast<const char*>(&subchunk2_size), 4);

    for (size_t i = 0; i < total_samples; ++i) {
        int16_t val = static_cast<int16_t>(clampf(buffer[i], -1.0f, 1.0f) * 32000.0f);
        wav.write(reinterpret_cast<const char*>(&val), 2);
    }

    wav.close();
}

// -----------------------------------------------------------------------------
// Frame Output Worker & Main Function
// -----------------------------------------------------------------------------
void write_ppm_frame(const std::string& out_path, const Framebuffer& fb) {
    std::ofstream ppm(out_path, std::ios::binary);
    if (!ppm.is_open()) return;

    ppm << "P6\n" << W << " " << H << "\n255\n";
    std::vector<uint8_t> line(W * 3);

    for (int y = 0; y < H; ++y) {
        int row_idx = y * W;
        for (int x = 0; x < W; ++x) {
            const Color& c = fb.pixels[row_idx + x];
            line[x * 3 + 0] = static_cast<uint8_t>(clampf(c.r, 0.0f, 1.0f) * 255.0f);
            line[x * 3 + 1] = static_cast<uint8_t>(clampf(c.g, 0.0f, 1.0f) * 255.0f);
            line[x * 3 + 2] = static_cast<uint8_t>(clampf(c.b, 0.0f, 1.0f) * 255.0f);
        }
        ppm.write(reinterpret_cast<const char*>(line.data()), line.size());
    }
}

int main(int argc, char** argv) {
    if (argc < 2) {
        std::cerr << "Usage:" << std::endl;
        std::cerr << "  " << argv[0] << " <frames_dir>        (renders frames 0000..0419)" << std::endl;
        std::cerr << "  " << argv[0] << " --audio <out.wav>   (renders 14s soundtrack)" << std::endl;
        return 1;
    }

    if (std::string(argv[1]) == "--audio") {
        if (argc < 3) {
            std::cerr << "Error: missing output WAV path." << std::endl;
            return 1;
        }
        generate_audio(argv[2]);
        return 0;
    }

    std::string frames_dir = argv[1];
    fs::create_directories(frames_dir);

    unsigned int num_threads = std::max(1u, std::thread::hardware_concurrency());
    std::atomic<int> next_frame{ 0 };
    std::vector<std::thread> workers;

    for (unsigned int th = 0; th < num_threads; ++th) {
        workers.emplace_back([&]() {
            Framebuffer fb;
            char filename[512];
            while (true) {
                int frame = next_frame.fetch_add(1);
                if (frame >= TOTAL_FRAMES) break;

                fb.clear(Color(0.0f, 0.0f, 0.0f));
                render_scene(fb, frame);

                std::snprintf(filename, sizeof(filename), "%s/frame_%04d.ppm", frames_dir.c_str(), frame);
                write_ppm_frame(filename, fb);
            }
        });
    }

    for (auto& w : workers) {
        if (w.joinable()) {
            w.join();
        }
    }

    return 0;
}
