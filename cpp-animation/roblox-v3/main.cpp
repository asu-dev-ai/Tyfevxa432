// Roblox-style aura story demo v2 - articulated characters, detailed worlds
// Pose/easing approach assisted by Groq openai/gpt-oss-120b (see groq_pose_code.txt)
#include <bits/stdc++.h>
using namespace std;
const int W=720,H=1280,FPS=30;
const double PI=acos(-1.0);
struct C{int r,g,b;};
struct V{double x,y,z;};
struct P{double x,y,z;};
vector<unsigned char> img(W*H*3);
double camx=0,camy=3.0,camz=-11,yaw=0;
static double clampd(double v,double a,double b){return max(a,min(b,v));}
static double lerp(double a,double b,double t){return a+(b-a)*t;}
static double sstep(double a,double b,double x){x=clampd((x-a)/(b-a),0,1);return x*x*(3-2*x);}
static double easeOut(double x){return 1-pow(1-clampd(x,0,1),3);}
static double easeBack(double x){double c=1.70158;x=clampd(x,0,1);return 1+(c+1)*pow(x-1,3)+c*pow(x-1,2);}
P proj(V v){double x=v.x-camx,y=v.y-camy,z=v.z-camz;double c=cos(yaw),s=sin(yaw);
 double rx=x*c-z*s,rz=x*s+z*c;rz=max(rz,0.6);double f=820/rz;
 return {W/2+rx*f,H*0.52-y*f,rz};}
void px(int x,int y,C c,double a=1){if(x<0||x>=W||y<0||y>=H||a<=0)return;a=min(a,1.0);
 int i=(y*W+x)*3;img[i]=img[i]*(1-a)+c.r*a;img[i+1]=img[i+1]*(1-a)+c.g*a;img[i+2]=img[i+2]*(1-a)+c.b*a;}
void tri(P a,P b,P c,C col,double al=1){
 int minx=max(0,(int)floor(min({a.x,b.x,c.x}))),maxx=min(W-1,(int)ceil(max({a.x,b.x,c.x})));
 int miny=max(0,(int)floor(min({a.y,b.y,c.y}))),maxy=min(H-1,(int)ceil(max({a.y,b.y,c.y})));
 double d=(b.y-c.y)*(a.x-c.x)+(c.x-b.x)*(a.y-c.y);if(fabs(d)<1e-6)return;
 for(int y=miny;y<=maxy;y++)for(int x=minx;x<=maxx;x++){
  double w1=((b.y-c.y)*(x-c.x)+(c.x-b.x)*(y-c.y))/d;
  double w2=((c.y-a.y)*(x-c.x)+(a.x-c.x)*(y-c.y))/d;
  if(w1>=-.001&&w2>=-.001&&1-w1-w2>=-.001)px(x,y,col,al);}}
void quad(V a,V b,V c,V d,C col,double al=1){tri(proj(a),proj(b),proj(c),col,al);tri(proj(a),proj(c),proj(d),col,al);}
C shade(C c,double f){return {(int)min(255.0,c.r*f),(int)min(255.0,c.g*f),(int)min(255.0,c.b*f)};}
V rot(V v,double ry,double rz,double rx){
 double x=v.x*cos(ry)+v.z*sin(ry),z=-v.x*sin(ry)+v.z*cos(ry),y=v.y;
 double x2=x*cos(rz)-y*sin(rz),y2=x*sin(rz)+y*cos(rz);
 double y3=y2*cos(rx)-z*sin(rx),z3=y2*sin(rx)+z*cos(rx);
 return {x2,y3,z3};}
struct Box{V c,s;double ry=0,rz=0,rx=0,al=1;C col;};
vector<Box> boxes;
void box(V c,V s,C col,double ry=0,double rz=0,double rx=0,double al=1){
 boxes.push_back({c,s,ry,rz,rx,al,col});}
void drawBox(const Box&b){
 V p[8];int n=0;
 for(int i=-1;i<=1;i+=2)for(int j=-1;j<=1;j+=2)for(int k=-1;k<=1;k+=2){
  V q=rot({i*b.s.x/2,j*b.s.y/2,k*b.s.z/2},b.ry,b.rz,b.rx);
  p[n++]={b.c.x+q.x,b.c.y+q.y,b.c.z+q.z};}
 int faces[6][4]={{0,1,3,2},{4,6,7,5},{0,4,5,1},{2,3,7,6},{0,2,6,4},{1,5,7,3}};
 double sh[6]={.70,1.06,.52,1.16,.86,.62};
 vector<int> ord={0,1,2,3,4,5};
 sort(ord.begin(),ord.end(),[&](int A,int B){double za=0,zb=0;
  for(int i=0;i<4;i++){za+=p[faces[A][i]].z;zb+=p[faces[B][i]].z;}return za>zb;});
 for(int f:ord)quad(p[faces[f][0]],p[faces[f][1]],p[faces[f][2]],p[faces[f][3]],shade(b.col,sh[f]),b.al);}
void flushBoxes(){
 stable_sort(boxes.begin(),boxes.end(),[](const Box&a,const Box&b){return a.c.z>b.c.z;});
 for(auto&b:boxes)drawBox(b);boxes.clear();}
void circle2d(double x,double y,double r,C c,double a=1){
 for(int j=(int)(y-r);j<y+r;j++)for(int i=(int)(x-r);i<x+r;i++)
  if((i-x)*(i-x)+(j-y)*(j-y)<r*r)px(i,j,c,a);}
void ellipse2d(double x,double y,double rx,double ry,C c,double a=1){
 for(int j=(int)(y-ry);j<y+ry;j++)for(int i=(int)(x-rx);i<x+rx;i++){
  double dx=(i-x)/rx,dy=(j-y)/ry;if(dx*dx+dy*dy<1)px(i,j,c,a);}}
void line2d(P a,P b,C c,int thick=2,double al=1){
 int n=max(2,(int)hypot(b.x-a.x,b.y-a.y));
 for(int i=0;i<=n;i++){double t=(double)i/n;
  circle2d(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t,thick,c,al);}}
double rnd(int i){double s=sin(i*12.9898)*43758.5453;return s-floor(s);}

// ---------- articulated character ----------
struct Pose{double lean=0,headTilt=0,headDown=0,bounce=0,squash=1;
 double shL=0.12,shR=-0.12,elL=0.15,elR=0.15,hipL=0.05,hipR=-0.05,kneeL=0.05,kneeR=0.05;
 double armUpL=0,armUpR=0;}; // armUp: raise sideways 0..1
Pose walkPose(double t,double amp=1,double freq=2.2){
 Pose p;double ph=t*freq*PI;
 p.hipL=sin(ph)*0.36*amp;p.hipR=sin(ph+PI)*0.36*amp;
 p.kneeL=max(0.0,sin(ph-1.2))*0.75*amp;p.kneeR=max(0.0,sin(ph+PI-1.2))*0.75*amp;
 p.shL=sin(ph+PI)*0.5*amp;p.shR=sin(ph)*0.5*amp; // counter-swing
 p.elL=0.25+max(0.0,sin(ph+PI))*0.35*amp;p.elR=0.25+max(0.0,sin(ph))*0.35*amp;
 p.bounce=fabs(cos(ph))*0.09*amp;p.lean=sin(ph)*0.05*amp;
 p.headTilt=-sin(ph)*0.06*amp;return p;}
Pose runPose(double t){Pose p=walkPose(t,1.5,3.4);p.lean+=0.22;
 p.elL+=0.7;p.elR+=0.7;p.bounce*=1.8;return p;}
Pose laughPose(double t){Pose p;double s=sin(t*9);
 p.bounce=fabs(s)*0.14;p.headTilt=s*0.18;p.lean=s*0.07;
 p.armUpL=0.55+0.25*sin(t*9+1);p.armUpR=0.55+0.25*sin(t*9);
 p.elL=0.5+0.3*s;p.elR=0.5-0.3*s;p.kneeL=p.kneeR=0.18+0.12*fabs(s);return p;}
Pose fearPose(double t){Pose p;double tr=sin(t*38)*0.03;
 p.armUpL=p.armUpR=0.85;p.elL=p.elR=0.9;p.headDown=0.25;p.lean=0.15+tr;
 p.kneeL=p.kneeR=0.45;p.bounce=-0.12+tr;p.shL=0.3+tr;p.shR=-0.3+tr;return p;}
Pose auraPose(double t){Pose p;p.armUpL=p.armUpR=0.35+0.1*sin(t*3);
 p.elL=p.elR=0.35;p.lean=-0.06;p.headDown=-0.18;p.kneeL=p.kneeR=0.22;
 p.hipL=0.16;p.hipR=-0.16;p.bounce=0.05*sin(t*3);return p;}
struct CharStyle{C shirt,pants,skin,hair,shoe;int hairStyle=0;bool backpack=false;};
// ONE-PIECE limb from pivot, angle a from straight-down, positive = swing toward +x.
// Box local +Y must map to (-sin a, cos a) i.e. rz=+a (v2 used rz=-a, which
// displaced every segment off its joint -> arms/legs looked like loose pieces).
// Segment is extended past both ends so it overlaps the torso at the pivot
// and the hand/shoe at the tip: no gap can ever open at a joint.
V limb(V pivot,double a,double len,double thick,C col,double zoff=0){
 V end={pivot.x+sin(a)*len,pivot.y-cos(a)*len,pivot.z+zoff};
 double ext=thick*0.55; // overlap into joint and tip
 V mid={(pivot.x+end.x)/2-sin(a)*0.0,(pivot.y+end.y)/2,(pivot.z+end.z)/2};
 box(mid,{thick,len+ext*2,thick},col,0,a);return end;}
void character(double x,double z,double groundY,const Pose&p,const CharStyle&st,int face,double scale=1,double ry=0){
 double s=scale*1.22;
 double hipY=groundY+(1.02+p.bounce)*s;
 double torsoY=hipY+0.58*s*p.squash;
 double lean=p.lean;
 // shadow
 P sp=proj({x,groundY+0.02,z});double sc=820/sp.z;
 ellipse2d(sp.x,sp.y,0.85*s*sc/8,0.16*s*sc/8,{0,0,0},0.28);
 // legs: ONE piece each, hip (inside torso) -> foot. Classic blocky style.
 // Knee pose values only shorten/lift the swing slightly, never split the leg.
 for(int side=-1;side<=1;side+=2){
  double hipA=clampd(side<0?p.hipL:p.hipR,-0.85,0.85);
  double knee=clampd(side<0?p.kneeL:p.kneeR,0,1.6);
  V hip={x+side*0.27*s,hipY+0.22*s,z}; // pivot buried inside torso bottom
  double legLen=(1.24-0.16*min(knee,1.0))*s;
  V foot=limb(hip,hipA,legLen,0.44*s,st.pants);
  // shoe glued to leg tip, overlapping it
  box({foot.x+0.05*s,foot.y-0.02*s,z-0.06*s},{0.5*s,0.24*s,0.66*s},st.shoe,ry,hipA*0.35);
 }
 // torso
 box({x,torsoY,z},{1.22*s,1.16*s*p.squash,0.62*s},st.shirt,ry,lean);
 box({x,torsoY-0.42*s,z-0.33*s},{1.24*s,0.2*s,0.05*s},shade(st.shirt,0.65),ry,lean);
 box({x,torsoY+0.18*s,z-0.33*s},{0.42*s,0.26*s,0.05*s},{255,255,255},ry,lean);
 if(st.backpack)box({x,torsoY+0.05*s,z+0.48*s},{0.9*s,1.0*s,0.34*s},{40,90,200},ry,lean);
 // arms: ONE piece each, shoulder (inside torso) -> hand. No elbow split,
 // no separate forearm piece. Elbow pose values only add a slight natural
 // inward tilt of the whole arm. Angle clamped so arm never folds over head.
 double shY=torsoY+0.46*s;
 for(int side=-1;side<=1;side+=2){
  double up=clampd(side<0?p.armUpL:p.armUpR,0,1);
  double swing=clampd(side<0?p.shL:p.shR,-0.8,0.8);
  double el=clampd(side<0?p.elL:p.elR,0,1.2);
  // hang slightly out; armUp raises sideways to just above horizontal
  double a=side*(0.16+up*1.55)+swing*(1-up*0.75)-side*el*0.12*(1-up);
  a=clampd(a,-2.0,2.0);
  V sh={x+side*0.52*s,shY,z}; // pivot buried inside torso (half-width 0.61s)
  V hand=limb(sh,a,1.02*s,0.42*s,st.shirt);
  // hand cube glued on arm tip, overlapping the arm end
  box(hand,{0.44*s,0.44*s,0.44*s},st.skin,ry,a);
 }
 // head
 double headY=torsoY+1.08*s*p.squash-p.headDown*0.3*s;
 double headX=x+p.headTilt*0.5*s+lean*0.4*s;
 box({headX,headY,z},{0.95*s,0.92*s,0.88*s},st.skin,ry,p.headTilt+lean*0.5,p.headDown);
 // hair
 if(st.hairStyle==0){box({headX,headY+0.52*s,z+0.03*s},{1.02*s,0.26*s,0.95*s},st.hair,ry,p.headTilt);
  box({headX,headY+0.34*s,z-0.42*s},{1.02*s,0.3*s,0.14*s},st.hair,ry,p.headTilt);}
 else if(st.hairStyle==1){box({headX,headY+0.55*s,z},{0.7*s,0.4*s,0.7*s},st.hair,ry,p.headTilt+0.15);}
 else{box({headX,headY+0.5*s,z},{1.05*s,0.34*s,0.98*s},st.hair,ry,p.headTilt);
  box({headX-0.55*s,headY+0.1*s,z},{0.2*s,0.8*s,0.9*s},st.hair,ry,p.headTilt);
  box({headX+0.55*s,headY+0.1*s,z},{0.2*s,0.8*s,0.9*s},st.hair,ry,p.headTilt);}
 flushBoxes();
 // face (screen space, follows head)
 P hp=proj({headX,headY,z-0.46*s});double fs=820/hp.z*s;
 double ex=0.19*fs,ey=-0.04*fs,er=max(2.2,0.06*fs);
 bool glow=(face==5);
 C eyeC=glow?C{255,190,40}:C{25,20,20};
 if(face==3){ // fear: wide eyes, o mouth
  circle2d(hp.x-ex,hp.y+ey,er*1.7,{255,255,255});circle2d(hp.x+ex,hp.y+ey,er*1.7,{255,255,255});
  circle2d(hp.x-ex,hp.y+ey,er*0.7,eyeC);circle2d(hp.x+ex,hp.y+ey,er*0.7,eyeC);
  circle2d(hp.x,hp.y+0.26*fs,er*1.5,{90,35,25});
 }else{
  circle2d(hp.x-ex,hp.y+ey,er,eyeC);circle2d(hp.x+ex,hp.y+ey,er,eyeC);
  if(glow){circle2d(hp.x-ex,hp.y+ey,er*2.6,{255,170,0},0.35);circle2d(hp.x+ex,hp.y+ey,er*2.6,{255,170,0},0.35);}
  int th=max(2,(int)(0.035*fs));
  if(face==1){ // laugh open mouth
   ellipse2d(hp.x,hp.y+0.24*fs,0.2*fs,0.14*fs,{100,35,25});
   ellipse2d(hp.x,hp.y+0.3*fs,0.12*fs,0.06*fs,{230,110,120});
   line2d({hp.x-ex-0.1*fs,hp.y-0.22*fs,0},{hp.x-ex+0.1*fs,hp.y-0.26*fs,0},eyeC,th);
   line2d({hp.x+ex-0.1*fs,hp.y-0.26*fs,0},{hp.x+ex+0.1*fs,hp.y-0.22*fs,0},eyeC,th);
  }else if(face==2||face==5){ // angry / aura
   line2d({hp.x-ex-0.12*fs,hp.y-0.26*fs,0},{hp.x-ex+0.1*fs,hp.y-0.13*fs,0},eyeC,th);
   line2d({hp.x+ex+0.12*fs,hp.y-0.26*fs,0},{hp.x+ex-0.1*fs,hp.y-0.13*fs,0},eyeC,th);
   line2d({hp.x-0.16*fs,hp.y+0.27*fs,0},{hp.x+0.16*fs,hp.y+0.27*fs,0},{90,35,25},th);
  }else if(face==4){ // sad
   line2d({hp.x-ex-0.1*fs,hp.y-0.14*fs,0},{hp.x-ex+0.1*fs,hp.y-0.26*fs,0},eyeC,th);
   line2d({hp.x+ex+0.1*fs,hp.y-0.14*fs,0},{hp.x+ex-0.1*fs,hp.y-0.26*fs,0},eyeC,th);
   for(int i=-7;i<=7;i++)circle2d(hp.x+i*fs/42,hp.y+0.3*fs-abs(i)*fs/220,max(1.5,0.028*fs),{90,35,25});
  }else{ // smile
   for(int i=-8;i<=8;i++)circle2d(hp.x+i*fs/42,hp.y+0.18*fs+abs(i)*fs/200,max(1.5,0.028*fs),{90,35,25});
  }
 }
}

// ---------- world pieces ----------
void sky(C top,C bot,double sunX,double sunY,C sunC,bool moon=false){
 for(int y=0;y<H;y++){double f=y/(double)H;
  C c={(int)lerp(top.r,bot.r,f),(int)lerp(top.g,bot.g,f),(int)lerp(top.b,bot.b,f)};
  for(int x=0;x<W;x++)px(x,y,c);}
 circle2d(sunX,sunY,95,sunC,0.16);circle2d(sunX,sunY,52,sunC,0.95);
 if(moon)circle2d(sunX+26,sunY-14,44,top,0.9);
}
void clouds(double t,C col,double alpha=0.8){
 for(int i=0;i<7;i++){double cx=fmod(i*210+t*14,980)-130,cy=90+i*46;
  ellipse2d(cx,cy,74,26,col,alpha);ellipse2d(cx+52,cy+8,54,20,col,alpha);
  ellipse2d(cx-54,cy+10,48,18,col,alpha);}}
void stars(double t){for(int i=0;i<130;i++){double x=rnd(i)*W,y=rnd(i+500)*520;
  px(x,y,{255,255,240},0.4+0.6*fabs(sin(t*2+i)));}}
void groundQuad(double x0,double x1,double z0,double z1,C col,double y=0,double al=1){
 quad({x0,y,z0},{x1,y,z0},{x1,y,z1},{x0,y,z1},col,al);}
void tree(double x,double z,double s,C leaf={38,150,72}){
 box({x,1.15*s,z},{0.36*s,2.3*s,0.36*s},{96,62,36});
 box({x,3.15*s,z},{1.9*s,1.9*s,1.9*s},leaf);
 box({x-0.7*s,2.55*s,z+0.2*s},{1.15*s,1.15*s,1.15*s},shade(leaf,1.18));
 box({x+0.7*s,2.6*s,z-0.15*s},{1.05*s,1.05*s,1.05*s},shade(leaf,0.85));
 box({x,4.15*s,z},{1.1*s,0.9*s,1.1*s},shade(leaf,1.1));
 for(int i=0;i<5;i++)box({x+(rnd(i+(int)x*7)-0.5)*1.6*s,(2.6+rnd(i+9)*1.4)*s,z-0.95*s},
   {0.16*s,0.16*s,0.1*s},{235,70,70});}
void lamp(double x,double z,bool on=true){
 box({x,2.1,z},{0.16,4.2,0.16},{45,48,55});
 box({x,4.3,z},{0.55,0.22,0.55},{35,38,45});
 if(on){P p=proj({x,4.15,z});circle2d(p.x,p.y,34,{255,225,140},0.22);
  circle2d(p.x,p.y,13,{255,240,180},0.95);}
 box({x,0.25,z},{0.5,0.5,0.5},{60,63,70});}
void building(double x,double z,double w,double h,C col,C roof,bool lit,double seed=0){
 box({x,h/2,z},{w,h,2.4},col);
 box({x,h+0.32,z},{w+0.6,0.65,2.9},roof);
 box({x,h+0.85,z},{w*0.4,0.5,1.6},shade(col,0.9)); // rooftop unit
 int cols=max(2,(int)(w/1.5)),rows=max(2,(int)(h/1.7));
 for(int i=0;i<cols;i++)for(int j=0;j<rows;j++){
  double wx=x-w/2+0.9+i*(w-1.8)/max(1,cols-1),wy=1.3+j*(h-2.2)/max(1,rows-1);
  bool on=lit&&rnd(seed+i*13+j*7)>0.35;
  box({wx,wy,z-1.24},{0.82,1.0,0.08},on?C{255,224,130}:C{70,110,150});
  box({wx,wy+0.55,z-1.26},{0.92,0.1,0.06},{240,240,235});}
 box({x,0.95,z-1.26},{1.1,1.9,0.1},{80,55,40}); // door
 box({x+ w/2-0.5,h*0.55,z-1.3},{0.7,0.7,0.35},{200,205,210}); // AC
}
void shop(double x,double z,double w,C col,C sign){
 building(x,z,w,5.2,col,{90,60,55},true,x);
 box({x,3.1,z-1.45},{w*0.92,0.75,0.18},sign);
 box({x,2.55,z-1.75},{w*0.95,0.14,1.1},shade(sign,0.75),0,0,0.35); // awning
 box({x-w*0.24,1.25,z-1.3},{w*0.4,1.9,0.1},{150,205,235});
 box({x+w*0.27,1.05,z-1.3},{0.95,2.1,0.1},{70,50,38});
 for(int i=0;i<4;i++)box({x-w*0.36+i*0.55,0.32,z-1.85},{0.45,0.64,0.45},
   i%2?C{220,140,50}:C{90,170,80});}
void school(double z,bool lit){
 building(0,z,15,8.5,{244,205,150},{165,60,50},lit,3);
 box({0,9.6,z-0.4},{7.5,1.15,0.4},{35,90,190}); // sign board
 for(int i=0;i<7;i++)box({-2.7+i*0.9,9.6,z-0.65},{0.55,0.7,0.08},{255,235,150});
 // columns + entrance
 for(double cx:{-3.2,-1.1,1.1,3.2})box({cx,2.2,z-2.6},{0.55,4.4,0.55},{250,246,235});
 box({0,4.65,z-2.6},{8.4,0.55,1.6},{190,80,60});
 box({0,1.5,z-1.35},{2.6,3.0,0.15},{60,45,90});
 box({-0.68,1.5,z-1.45},{1.15,2.8,0.08},{110,170,220});
 box({0.68,1.5,z-1.45},{1.15,2.8,0.08},{110,170,220});
 for(int i=0;i<4;i++)box({0,0.14+i*0.16,z-3.4+i*0.42},{5.5-i*0.5,0.16,0.55},{205,200,190});
 // clock
 P cp=proj({0,7.4,z-1.35});double cs=820/cp.z;
 circle2d(cp.x,cp.y,0.62*cs/8,{255,255,255});circle2d(cp.x,cp.y,0.52*cs/8,{40,50,80});
 circle2d(cp.x,cp.y,0.44*cs/8,{255,255,255});
 line2d(cp,{cp.x+0.2*cs/8,cp.y-0.28*cs/8,0},{30,30,30},3);
 line2d(cp,{cp.x-0.3*cs/8,cp.y+0.05*cs/8,0},{30,30,30},3);
 // flag
 box({-6.4,5.5,z-3},{0.12,11,0.12},{220,220,220});
 box({-5.55,10.4,z-3},{1.6,0.95,0.06},{40,170,80});
 box({-5.55,10.4,z-3.05},{0.5,0.95,0.05},{255,255,255});
 // fence
 for(double fx=-11;fx<=11;fx+=1.1)if(fabs(fx)>2.6)
  box({fx,0.75,z-6.5},{0.14,1.5,0.14},{70,80,95});
 box({-6.8,1.25,z-6.5},{8.6,0.14,0.12},{70,80,95});
 box({6.8,1.25,z-6.5},{8.6,0.14,0.12},{70,80,95});
}
void road(double z0,double z1,bool wet){
 groundQuad(-30,30,z0,z1,{66,158,78});
 groundQuad(-7.5,7.5,z0,z1,wet?C{42,46,58}:C{58,61,68},0.02);
 groundQuad(-9.6,-7.5,z0,z1,{192,190,180},0.04);
 groundQuad(7.5,9.6,z0,z1,{192,190,180},0.04);
 for(double zz=z0;zz<z1;zz+=3.2)groundQuad(-0.16,0.16,zz,zz+1.6,{250,225,90},0.06);
 for(int i=0;i<6;i++)groundQuad(-6.6+i*2.25,-5.1+i*2.25,1.2,2.6,{240,240,235},0.055); // crosswalk
 if(wet)for(int i=0;i<9;i++){double rx=-6+rnd(i*3)*12,rz=z0+rnd(i*7)*(z1-z0);
  groundQuad(rx,rx+1.4,rz,rz+2.2,{255,205,110},0.07,0.14);}
}
void car(double x,double z,C col,double ry=0){
 box({x,0.72,z},{3.4,0.85,1.7},col,ry);
 box({x-0.15,1.42,z},{1.9,0.75,1.55},shade(col,0.92),ry);
 box({x-0.15,1.45,z-0.8},{1.7,0.55,0.06},{140,200,235},ry);
 for(double wx:{-1.15,1.15}){box({x+wx,0.38,z-0.82},{0.72,0.72,0.24},{22,22,26},ry);
  box({x+wx,0.38,z-0.96},{0.36,0.36,0.06},{190,195,200},ry);}
 box({x+1.72,0.78,z-0.5},{0.08,0.3,0.5},{255,240,170},ry);
 box({x-1.72,0.78,z-0.5},{0.08,0.3,0.5},{230,60,50},ry);}
void bus(double x,double z,double t,bool lights=true){
 double bob=sin(t*9)*0.025;
 box({x,1.85+bob,z},{6.4,2.9,2.1},{250,185,25});
 box({x,3.42+bob,z},{6.0,0.35,1.9},{235,165,20});
 box({x,2.5+bob,z-1.08},{5.7,0.95,0.08},{85,165,215});
 for(int i=0;i<5;i++)box({x-2.3+i*1.15,2.5+bob,z-1.14},{0.12,0.95,0.06},{60,60,65});
 box({x+2.55,1.55+bob,z-1.08},{0.95,2.2,0.08},{120,190,225}); // door glass
 box({x,1.05+bob,z-1.09},{6.42,0.42,0.06},{40,90,190}); // stripe
 box({x,3.15+bob,z-1.09},{2.6,0.42,0.06},{35,35,45}); // route sign
 for(int i=0;i<4;i++)box({x-0.9+i*0.6,3.15+bob,z-1.14},{0.4,0.26,0.05},{255,220,90});
 for(double wx:{-2.15,2.15}){box({x+wx,0.52,z-0.95},{1.0,1.0,0.35},{20,20,24});
  box({x+wx,0.52,z-1.15},{0.5,0.5,0.08},{200,205,210});}
 if(lights)for(double hx:{-2.85,2.85}){P p=proj({x+hx,1.05+bob,z-1.1});
  circle2d(p.x,p.y,26,{255,240,170},0.25);circle2d(p.x,p.y,11,{255,250,205},0.95);}
}
void bench(double x,double z){box({x,0.62,z},{2.2,0.16,0.6},{150,95,55});
 box({x,1.12,z+0.32},{2.2,0.55,0.14},{150,95,55});
 box({x-0.9,0.3,z},{0.16,0.6,0.55},{55,55,60});box({x+0.9,0.3,z},{0.16,0.6,0.55},{55,55,60});}
void props(double t){
 // hydrant, bins, crates, signpost
 box({-6.2,0.45,2.2},{0.5,0.9,0.5},{215,55,45});box({-6.2,1.0,2.2},{0.34,0.3,0.34},{245,200,60});
 box({6.3,0.55,1.6},{0.85,1.1,0.85},{60,140,90});box({6.3,1.16,1.6},{0.95,0.14,0.95},{45,110,70});
 box({-5.4,0.4,4.5},{0.8,0.8,0.8},{190,140,80},0.3);box({-5.3,1.15,4.5},{0.65,0.65,0.65},{210,165,95},-0.2);
 box({5.7,1.6,5.5},{0.14,3.2,0.14},{90,95,105});
 box({5.7,3.05,5.5},{1.5,0.55,0.08},{35,120,200});
 box({5.7,2.42,5.5},{1.2,0.45,0.08},{240,170,40});
}
void rainFx(double t,double amount=1){
 int n=(int)(170*amount);
 for(int i=0;i<n;i++){double rx=fmod(i*73.7+t*330,780)-30;
  double ry=fmod(i*137.3+t*760,1360)-40;
  line2d({rx,ry,0},{rx-9,ry+30,0},{185,218,255},1,0.34);}}
void auraFx(double x,double z,double t,double power,double groundY=0){
 if(power<=0.01)return;
 for(int i=0;i<240*power;i++){
  double fr=rnd(i*3+1),ang=fr*6.283+t*(1.6+fr*1.4);
  double rad=(0.85+0.5*sin(i+t*4))*power;
  double yy=fmod(fr*4.6+t*(1.5+fr),4.8)*power;
  V p={x+cos(ang)*rad,groundY+yy,z+sin(ang)*rad*0.42};
  P q=proj(p);double r=(9+20*(1-yy/5.2))*power;
  C c=yy<1.3?C{255,85,0}:(yy<2.8?C{255,155,0}:C{255,232,90});
  circle2d(q.x,q.y,r,c,0.20);}
 for(int i=0;i<100;i++){double a=i/100.0*6.283;
  P q=proj({x+cos(a)*1.9*power,groundY+0.09,z+sin(a)*0.9*power});
  circle2d(q.x,q.y,7,{255,175,0},0.65);}
 // rising sparks
 for(int i=0;i<46*power;i++){double fr=rnd(i*7+2);
  double yy=fmod(fr*6+t*2.6,6.0)*power;
  P q=proj({x+(fr-0.5)*3.4*power,groundY+yy,z+(rnd(i)-0.5)*1.2});
  circle2d(q.x,q.y,3.5,{255,220,110},0.9);}
}
void shadowFigure(double x,double z,double t,double scale=1,double alpha=0.92){
 Pose p;p.armUpL=0.25+0.12*sin(t*2.2);p.armUpR=0.25+0.12*cos(t*2.2);
 p.elL=p.elR=0.5;p.lean=0.12;p.bounce=0.06*sin(t*2.6);
 CharStyle st{{16,16,26},{12,12,20},{22,22,34},{8,8,14},{10,10,16},0,false};
 character(x,z,0,p,st,0,scale);
 // glowing eyes
 P hp=proj({x,3.35*scale,z-0.5*scale});double fs=820/hp.z*scale;
 circle2d(hp.x-0.19*fs,hp.y,0.09*fs,{255,60,60},alpha);
 circle2d(hp.x+0.19*fs,hp.y,0.09*fs,{255,60,60},alpha);
 circle2d(hp.x-0.19*fs,hp.y,0.2*fs,{255,40,40},0.3);
 circle2d(hp.x+0.19*fs,hp.y,0.2*fs,{255,40,40},0.3);
}
void flashFx(double a){if(a>0)for(int y=0;y<H;y++)for(int x=0;x<W;x++)px(x,y,{255,255,255},a);}
void vignette(){for(int y=0;y<H;y++)for(int x=0;x<W;x++){
 double dx=(x-W/2.0)/(W/2.0),dy=(y-H/2.0)/(H/2.0);
 double d=dx*dx+dy*dy;if(d>0.85)px(x,y,{0,0,0},min(0.42,(d-0.85)*0.55));}}

// styles
CharStyle hero{{35,40,55},{28,30,42},{245,205,80},{30,22,18},{235,235,235},0,true};
CharStyle bully1{{70,190,90},{45,70,165},{245,205,80},{20,20,20},{240,80,60},1,false};
CharStyle bully2{{228,70,70},{60,60,72},{245,205,80},{90,55,25},{250,250,250},0,false};
CharStyle friendSt{{240,150,190},{120,80,200},{245,205,80},{60,35,20},{255,255,255},2,false};

void streetWorld(double t,bool night,bool wet){
 road(-6,34,wet);
 shop(-11.5,13,8,{238,196,158},{205,70,60});
 shop(11.5,14,8,{178,208,238},{40,130,200});
 building(-12,22,9,11,{232,214,188},{130,70,60},night,5);
 building(12.5,23,9,12,{205,220,240},{80,90,120},night,9);
 building(0,30,14,13,{240,222,190},{150,80,65},night,14);
 tree(-8.6,6.5,1.05);tree(8.8,7.5,0.95);tree(-9.2,11,1.2);tree(9.4,12,1.1);
 lamp(-7.6,3.5,night);lamp(7.6,4.5,night);lamp(-7.6,10,night);lamp(7.6,11,night);
 car(-4.6,9.5,{70,130,220});car(4.8,15,{220,80,70});
 bench(-8.2,2.8);bench(8.4,3.4);props(t);
 flushBoxes();
}
int main(int argc,char**argv){
 int startF=argc>1?atoi(argv[1]):0;
 int endF=argc>2?atoi(argv[2]):FPS*120;
 for(int fr=startF;fr<endF;fr++){
  double t=fr/(double)FPS;
  int scene=min(9,(int)(t/12));double st=t-scene*12; // scene time
  // camera per scene
  double push=sstep(0,12,st);
  camz=-7.6+1.5*push;camx=sin(st*0.32)*0.55;camy=2.45-0.25*push;yaw=sin(st*0.24)*0.055;
  if(scene==3||scene==6||scene==8){camx+=sin(t*47)*0.05*sstep(4,6,st);camy+=cos(t*53)*0.04*sstep(4,6,st);}
  if(scene==8&&st>7){camx+=sin(t*90)*0.09;camy+=cos(t*83)*0.07;}
  double flash=0;
  if(scene==0){ // school morning, bullies laugh
   sky({70,150,235},{190,228,250},600,170,{255,242,180});
   clouds(t,{255,255,255},0.85);
   groundQuad(-30,30,-6,40,{86,176,92});
   groundQuad(-3.4,3.4,-6,16,{214,204,186},0.03);
   for(double zz=-4;zz<15;zz+=2.4)groundQuad(-3.4,3.4,zz,zz+0.18,{190,178,160},0.045);
   groundQuad(-13,-4.2,-2,12,{240,150,170},0.025); // flower beds
   groundQuad(4.2,13,-2,12,{240,190,90},0.025);
   for(int i=0;i<40;i++){double fx=(i%2?1:-1)*(4.8+rnd(i)*7),fz=rnd(i+40)*12;
    box({fx,0.32,fz},{0.22,0.5,0.22},{50,150,70});
    box({fx,0.66,fz},{0.34,0.3,0.34},i%3?C{240,90,140}:C{250,220,80});}
   school(18,false);
   tree(-9.5,8,1.25);tree(9.5,8.5,1.15);tree(-12,14,1.4);tree(12,14,1.35);
   lamp(-5.2,4,false);lamp(5.2,4.6,false);bench(-6.4,1.8);bench(6.6,2.2);
   car(-8.8,12.5,{240,200,60});
   flushBoxes();
   double hx=lerp(-3.4,0.4,easeOut(st/9));
   character(hx,2.6,0,walkPose(t,0.9),hero,4);
   Pose lp=laughPose(t);
   character(2.9,3.4,0,lp,bully1,1);
   character(4.6,2.7,0,laughPose(t+0.7),bully2,1);
   character(-2.9,4.8,0,walkPose(t+2,0.8),friendSt,0,0.95);
   // pointing arm emphasis: paper plane
   double pxp=2.9-sin(st*1.4)*0.4;
   P pp=proj({pxp,3.1+sin(t*6)*0.12,3.2});circle2d(pp.x,pp.y,7,{255,255,255},0.95);
  }else if(scene==1){ // rainy street, paper throw
   sky({52,66,96},{110,125,150},610,150,{220,225,235});
   clouds(t,{70,80,100},0.9);
   streetWorld(t,true,true);
   bus(5.6,8.5,t);
   flushBoxes();
   double hx=lerp(2.8,-0.6,easeOut(st/10));
   Pose wp=walkPose(t,0.75);wp.headDown=0.4;wp.lean=0.14;
   character(hx,2.4,0,wp,hero,4);
   character(-3.4,4.2,0,laughPose(t),bully1,1);
   character(-5.0,3.4,0,laughPose(t+1.1),bully2,1);
   // thrown paper balls arc toward hero
   for(int i=0;i<3;i++){double ph=fmod(st*0.55+i*0.33,1.0);
    double bx=lerp(-3.4,hx,ph),by=2.9+sin(ph*PI)*1.1-ph*1.2;
    P bp=proj({bx,by,3.2});circle2d(bp.x,bp.y,9,{245,245,245},0.95);}
   rainFx(t,0.85);
  }else if(scene==2){ // bus stop shadow
   sky({18,24,52},{52,60,96},600,150,{235,240,250},true);
   stars(t);clouds(t,{38,44,66},0.85);
   streetWorld(t,true,true);
   // bus stop shelter
   box({-4.6,2.75,4.6},{3.6,0.18,1.5},{45,110,190});
   for(double sx:{-6.2,-3.0})box({sx,1.35,4.6},{0.16,2.7,0.16},{70,78,90});
   box({-4.6,1.5,5.25},{3.4,2.2,0.08},{150,200,230});
   bench(-4.6,4.7);
   bus(6.2,7.5,t);
   flushBoxes();
   double appear=sstep(4.5,7,st);
   if(appear>0)shadowFigure(3.1,5.6,t,1.12);
   Pose fp=st<4.5?walkPose(t,0.5):fearPose(t);
   if(st<4.5)fp.headDown=0.3;
   character(-1.2,2.6,0,fp,hero,st<4.5?4:3);
   if(st>4.5){ // whisper rings from shadow to hero
    for(int i=0;i<3;i++){double ph=fmod(st*0.5+i*0.33,1.0);
     double rx=lerp(3.1,-1.2,ph),ry=3.3-ph*0.5;
     P rp=proj({rx,ry,4.2});double rr=12+ph*46;
     for(int k=0;k<28;k++){double a=k/28.0*6.283;
      px(rp.x+cos(a)*rr,rp.y+sin(a)*rr*0.62,{200,210,255},0.5*(1-ph));}}}
   if((st>3.9&&st<4.05)||(st>8.6&&st<8.72))flash=0.32;
   rainFx(t,1);
  }else if(scene==3){ // alley chase
   sky({14,18,42},{44,50,82},590,140,{230,238,250},true);
   stars(t);
   groundQuad(-30,30,-6,40,{52,54,64});
   groundQuad(-4.6,4.6,-6,34,{66,68,78},0.03);
   for(int i=0;i<16;i++)groundQuad(-4.6,4.6,-4+i*2.4,-3.8+i*2.4,{52,54,64},0.045);
   // alley walls with brick lines, windows, pipes, doors
   for(int side=-1;side<=1;side+=2){
    box({side*7.6,5.5,12},{5.5,11,26},{side<0?150:128,side<0?96:104,side<0?82:118});
    for(int r2=0;r2<9;r2++)box({side*4.82,0.8+r2*1.15,12},{0.08,0.09,25},{90,66,58});
    for(int i=0;i<5;i++){double wz=2+i*5.2;
     box({side*4.8,4.6+(i%2)*2.4,wz},{0.1,1.5,1.2},
       rnd(i+side*9)>0.45?C{255,220,130}:C{52,72,105});
     box({side*4.78,1.25,wz+2.2},{0.12,2.5,1.25},{62,46,40});}
    box({side*4.72,4.4,6},{0.22,8.8,0.22},{95,100,110}); // pipe
    box({side*4.72,4.4,16},{0.22,8.8,0.22},{95,100,110});
   }
   // dumpster, crates, barrels, fire escape
   box({-3.7,0.85,7.5},{1.9,1.7,1.3},{52,120,84});
   box({-3.7,1.78,7.5},{2.0,0.16,1.4},{42,100,70});
   box({3.8,0.45,5.2},{0.9,0.9,0.9},{190,140,80},0.25);
   box({3.75,1.32,5.2},{0.75,0.75,0.75},{212,168,98},-0.18);
   box({3.9,0.62,9.8},{0.85,1.25,0.85},{70,110,190});
   box({-3.9,0.62,12.5},{0.85,1.25,0.85},{200,90,60});
   for(int i=0;i<4;i++)box({4.55,3.4+i*1.7,11},{0.7,0.12,3.4},{60,64,72});
   lamp(-4.2,2.5,true);lamp(4.2,13,true);
   flushBoxes();
   double hx=sin(st*0.9)*1.6;
   double jump=(st>5.4&&st<6.4)?sin((st-5.4)*PI)*1.15:0;
   Pose rp=runPose(t);if(jump>0.1){rp.kneeL=1.2;rp.kneeR=0.4;rp.armUpL=0.7;rp.armUpR=0.5;}
   character(hx,2.4,jump,rp,hero,3);
   shadowFigure(hx-2.6,5.2,t,1.05);
   shadowFigure(hx+2.7,6.0,t+1,1.0);
   shadowFigure(hx+0.4,8.2,t+2,1.15);
   rainFx(t,0.8);
  }else if(scene==4){ // park fall, cracks glow
   sky({24,30,64},{84,78,120},600,155,{238,240,250},true);
   stars(t);clouds(t,{50,54,84},0.8);
   groundQuad(-30,30,-6,40,{44,104,58});
   groundQuad(-2.6,2.6,-6,26,{176,158,128},0.03);
   for(double zz=-4;zz<24;zz+=2.6)groundQuad(-2.6,2.6,zz,zz+0.16,{152,134,106},0.045);
   // fountain
   box({6.8,0.55,10},{3.4,1.1,3.4},{170,178,190});
   box({6.8,1.25,10},{2.9,0.3,2.9},{90,180,235});
   box({6.8,2.1,10},{0.55,2.2,0.55},{185,192,205});
   box({6.8,3.35,10},{1.5,0.35,1.5},{170,178,190});
   for(int i=0;i<26;i++){double ph=fmod(t*0.9+rnd(i),1.0);
    P wp=proj({6.8+(rnd(i+3)-0.5)*2.4,3.4-ph*2.0,10+(rnd(i+6)-0.5)*2.4});
    circle2d(wp.x,wp.y,3.5,{170,225,255},0.8);}
   tree(-7.5,6,1.3,{30,110,60});tree(8.6,5,1.15,{30,110,60});
   tree(-9.5,12,1.5,{26,96,54});tree(10,13,1.4,{26,96,54});tree(0,20,1.6,{24,90,50});
   bench(-4.6,3.2);bench(4.8,3.8);lamp(-5.4,6.5,true);lamp(5.6,7,true);
   for(int i=0;i<36;i++){double fx=(rnd(i)-0.5)*20,fz=rnd(i+30)*16;
    if(fabs(fx)>3.2)box({fx,0.3,fz},{0.3,0.45,0.3},i%3?C{235,120,170}:C{250,225,110});}
   building(-13,24,9,12,{70,78,110},{50,54,80},true,21);
   building(13,25,9,13,{76,84,118},{54,58,86},true,27);
   flushBoxes();
   double fall=sstep(1.5,3.2,st);
   Pose p;
   if(fall<1){p=runPose(t);p.lean+=fall*0.5;p.bounce-=fall*0.35;}
   else{p.kneeL=p.kneeR=1.85;p.hipL=0.25;p.hipR=-0.25;p.lean=0.24;
    p.armUpL=p.armUpR=0.12;p.elL=p.elR=0.25;p.headDown=0.5;p.bounce=-0.44;}
   double rise=sstep(9.5,11.5,st);
   if(rise>0){Pose a=auraPose(t);p.lean=lerp(p.lean,a.lean,rise);
    p.bounce=lerp(p.bounce,a.bounce,rise);p.kneeL=p.kneeR=lerp(1.85,0.22,rise);
    p.headDown=lerp(0.5,-0.18,rise);p.armUpL=p.armUpR=lerp(0.12,0.4,rise);}
   character(0,2.6,0,p,hero,st>8?5:4);
   // glowing cracks
   double crack=sstep(4.5,7,st);
   if(crack>0)for(int i=0;i<14;i++){double a=i/14.0*6.283+rnd(i);
    double len=(1.2+rnd(i+4)*2.6)*crack;
    P c0=proj({0,0.06,2.6}),c1=proj({cos(a)*len,0.06,2.6+sin(a)*len*0.5});
    line2d(c0,c1,{255,175,40},4,0.85);
    line2d(c0,c1,{255,235,150},2,0.95);}
   auraFx(0,2.6,t,sstep(8.5,11.5,st)*0.75);
   rainFx(t,0.45);
  }else if(scene==5){ // aura explode, bullies fear
   sky({30,34,74},{120,84,110},600,160,{255,214,150});
   stars(t);clouds(t,{66,60,96},0.8);
   streetWorld(t,true,true);
   flushBoxes();
   double power=0.55+0.45*sstep(0,3.5,st);
   if(st<1.2)flash=(1.2-st)*0.35;
   auraFx(0,2.6,t,power);
   character(0,2.6,0.12*sin(t*3),auraPose(t),hero,5);
   auraFx(0,2.6,t,power*0.5);
   // shockwave ring early
   if(st<3){double rr=st*230;
    for(int k=0;k<60;k++){double a=k/60.0*6.283;
     px(W/2+cos(a)*rr,H*0.66+sin(a)*rr*0.42,{255,200,90},0.55*(1-st/3));}}
   // leaves/debris swirling
   for(int i=0;i<42;i++){double a=t*(1.4+rnd(i))+i,rad=1.6+rnd(i+8)*3.2;
    P lp=proj({cos(a)*rad,0.4+fmod(t*0.7+rnd(i+3)*3,3.4),2.6+sin(a)*rad*0.4});
    circle2d(lp.x,lp.y,4.5,i%3?C{240,170,60}:C{120,200,90},0.9);}
   double back=sstep(2,5,st)*0.55;
   character(-2.75-back,3.9,0,fearPose(t),bully1,3);
   character(2.8+back,3.7,0,fearPose(t+0.8),bully2,3);
   rainFx(t,0.5);
  }else if(scene==6){ // shadow creatures attack, punch shockwave
   sky({16,20,48},{58,52,92},600,150,{235,240,250},true);
   stars(t);
   streetWorld(t,true,true);
   flushBoxes();
   auraFx(0,2.8,t,0.85);
   // punch cycles at 3.5s and 8s
   double punch=0;
   for(double pt:{3.5,8.0}){double d=st-pt;if(d>0&&d<0.85)punch=max(punch,sin(d/0.85*PI));}
   Pose p=auraPose(t);
   if(punch>0){p.armUpR=lerp(p.armUpR,0.02,punch);p.elR=lerp(p.elR,0.02,punch);
    p.shR=lerp(p.shR,1.35,punch);p.lean+=punch*0.28;p.kneeL+=punch*0.4;}
   character(0,2.8,0,p,hero,5);
   if(punch>0.25){ // fist glow + shockwave + debris
    P fp=proj({1.75,2.75,2.2});circle2d(fp.x,fp.y,52*punch,{255,180,50},0.4);
    circle2d(fp.x,fp.y,26*punch,{255,235,160},0.85);
    double rr=punch*330;
    for(int k=0;k<70;k++){double a=k/70.0*6.283;
     px(fp.x+cos(a)*rr,fp.y+sin(a)*rr*0.8,{255,205,100},0.6*(1-punch));}
    for(int i=0;i<30;i++){double a=rnd(i)*6.283,d=punch*(90+rnd(i+5)*260);
     circle2d(fp.x+cos(a)*d,fp.y+sin(a)*d*0.8,4+rnd(i)*5,{120,110,100},0.9);}}
   double fly=punch*3.2;
   shadowFigure(-3.2-fly,4.4,t,1.05);
   shadowFigure(3.4+fly*0.7,4.8,t+1,1.0);
   shadowFigure(-1.8,7.2,t+2,1.15);
   shadowFigure(2.2,7.8,t+3,1.1);
   rainFx(t,0.7);
  }else if(scene==7){ // bus dash save friend
   sky({40,52,92},{128,120,150},600,155,{255,220,170});
   clouds(t,{80,88,116},0.9);
   streetWorld(t,true,true);
   double busX=lerp(11,3.4,easeOut(sstep(2.5,6.2,st)));
   if(st>6.2)busX=3.4+sin(t*30)*0.02*sstep(6.2,6.6,st)*(1-sstep(7.5,9,st));
   bus(busX,5.2,t);
   flushBoxes();
   // friend frozen in road
   character(1.15,3.0,0,st<6.2?fearPose(t):auraPose(t),friendSt,st<6.2?3:0,0.95);
   // hero dash from left, then hand stop pose
   double dash=sstep(3.2,6.0,st);
   double hx=lerp(-6.5,2.15,easeOut(dash));
   Pose p;
   if(st<6.0)p=runPose(t);
   else{p=auraPose(t);p.armUpR=0.72;p.elR=0.05;p.shR=0.4;p.lean=0.3;
    p.hipL=0.5;p.hipR=-0.55;p.kneeL=0.7;p.kneeR=0.15;}
   // speed lines while dashing
   if(st>3.2&&st<6.2)for(int i=0;i<22;i++){
    double ly=300+rnd(i)*700,lx=fmod(i*211+t*2400,900)-90;
    line2d({lx,ly,0},{lx+130,ly,0},{255,220,150},3,0.5);}
   auraFx(hx,3.0,t,st<6?0.55:0.95);
   character(hx,3.0,0,p,hero,5);
   if(st>6.0&&st<8.5){ // shield ring at hand
    P hp2=proj({3.15,2.9,2.6});double rr=60+sin(t*10)*10;
    for(int k=0;k<48;k++){double a=k/48.0*6.283;
     px(hp2.x+cos(a)*rr,hp2.y+sin(a)*rr,{255,200,90},0.8);}}
   rainFx(t,0.9);
  }else if(scene==8){ // giant shadow, leap blast
   sky({12,16,44},{66,44,92},600,145,{240,242,252},true);
   stars(t);clouds(t,{44,40,76},0.85);
   streetWorld(t,true,true);
   flushBoxes();
   double giant=sstep(0.5,3,st);
   if(giant>0)shadowFigure(3.0,12.5,t,1.4+giant*1.35);
   double leap=(st>6&&st<8.6)?sin((st-6)/2.6*PI)*3.4:0;
   Pose p=auraPose(t);
   if(leap>0.1){p.armUpL=p.armUpR=0.95;p.elL=p.elR=0.15;p.kneeL=0.9;p.kneeR=0.35;p.lean=-0.15;}
   auraFx(0,3.2,t,0.9,leap);
   character(0,3.2,leap,p,hero,5);
   // charge orb then beam
   if(st>6.4&&st<8.2){P op=proj({0,leap+5.6,3.0});
    double orad=18+sstep(6.4,8.2,st)*46;
    circle2d(op.x,op.y,orad,{255,170,40},0.45);
    circle2d(op.x,op.y,orad*0.62,{255,240,180},0.95);}
   if(st>=8.2&&st<10.2){double bp=sstep(8.2,8.55,st)*(1-sstep(9.7,10.2,st));
    P a=proj({0,leap+5.4,3.0}),b=proj({3.0,8.2,12.2});
    for(int wdt=26;wdt>4;wdt-=6)
     line2d(a,b,wdt>14?C{255,140,20}:C{255,240,190},(int)(wdt*bp),0.55);
    flash=bp*0.4;
    for(int i=0;i<50;i++){double a2=rnd(i)*6.283,d=rnd(i+4)*bp*300;
     circle2d(b.x+cos(a2)*d,b.y+sin(a2)*d*0.75,4+rnd(i)*6,{255,200,100},0.9);}}
   rainFx(t,0.6);
  }else{ // sunrise school, apology, wave
   sky({250,170,110},{255,226,180},600,210,{255,236,180});
   clouds(t,{255,240,225},0.85);
   groundQuad(-30,30,-6,40,{92,182,96});
   groundQuad(-3.4,3.4,-6,16,{218,208,190},0.03);
   for(double zz=-4;zz<15;zz+=2.4)groundQuad(-3.4,3.4,zz,zz+0.18,{194,182,164},0.045);
   groundQuad(-13,-4.2,-2,12,{242,160,180},0.025);
   groundQuad(4.2,13,-2,12,{242,198,100},0.025);
   for(int i=0;i<40;i++){double fx=(i%2?1:-1)*(4.8+rnd(i)*7),fz=rnd(i+40)*12;
    box({fx,0.32,fz},{0.22,0.5,0.22},{50,150,70});
    box({fx,0.66,fz},{0.34,0.3,0.34},i%3?C{240,90,140}:C{250,220,80});}
   school(18,false);
   tree(-9.5,8,1.25);tree(9.5,8.5,1.15);tree(-12,14,1.4);tree(12,14,1.35);
   lamp(-5.2,4,false);lamp(5.2,4.6,false);bench(-6.4,1.8);bench(6.6,2.2);
   flushBoxes();
   // bullies bow then stand
   double bow=sin(clampd(st/5,0,1)*PI);
   for(int i=0;i<2;i++){Pose p;p.lean=bow*0.75;p.headDown=bow*0.5;
    p.armUpL=p.armUpR=0.06;p.elL=p.elR=0.2;p.bounce=-bow*0.18;
    character(i?3.1:-3.1,3.6,0,p,i?bully2:bully1,4);}
   Pose hp;hp.armUpR=0.92;hp.elR=0.25+0.45*sin(t*7);hp.armUpL=0.1;
   hp.headTilt=0.08*sin(t*3.5);hp.bounce=fabs(sin(t*3.5))*0.07;
   auraFx(0,2.7,t,0.4);
   character(0,2.7,0,hp,hero,0);
   character(1.9,4.4,0,laughPose(t),friendSt,1,0.95);
   // sparkles
   for(int i=0;i<36;i++){double sx=rnd(i)*W,sy=fmod(rnd(i+9)*H-t*46,H);
    circle2d(sx,sy,3,{255,230,140},0.55+0.45*sin(t*5+i));}
  }
  flashFx(flash);
  vignette();
  // scene fade in/out
  double fade=min(sstep(0,0.45,st),1-sstep(11.55,12,st));
  if(fade<1)for(int y=0;y<H;y++)for(int x=0;x<W;x++)px(x,y,{0,0,0},1-fade);
  cout<<"P6\n"<<W<<" "<<H<<"\n255\n";
  cout.write((char*)img.data(),img.size());
 }
 return 0;
}
