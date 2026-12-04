// Shared geometry, lighting and projection for the four Field Notes exhibits.
// RenderPass 1 photographs the plinth and set. Pass 2 photographs the subject.
// Invisible objects still participate in shadowing and reflection.
#version 3.7;
#include "shapes.inc"

#ifndef (RenderPass)
  #declare RenderPass = 0;
#end

global_settings {
  assumed_gamma 1
  max_trace_level 9
  radiosity {
    pretrace_start 0.08 pretrace_end 0.02
    count 38 nearest_count 5 error_bound 0.92
    recursion_limit 2 low_error_factor 0.5 brightness 0.86
  }
}
background { color rgbt <0.24,0.29,0.27,1> }
camera {
  orthographic
  location <5.5,6.3,-11.1>
  look_at <0,0.72,0>
  right x*10.1 up y*7.15
}
light_source {
  <-5.4,8.5,-6.0> color rgb <1.25,1.12,0.96>
  area_light <4,0,0>, <0,0,3.8>, 4, 4 adaptive 1
}
light_source {
  <4.6,4.7,4.1> color rgb <0.33,0.42,0.45>
  area_light <3.2,0,0>, <0,0,2.5>, 3, 3 adaptive 1
}
light_source { <0,2.7,-9.0> color rgb <.16,.19,.18> }

#macro Surface(C, Shine, Rough)
  texture {
    pigment { color srgb C }
    finish { diffuse .74 specular Shine roughness Rough ambient .03 }
  }
#end
#macro Metal(C, Shine, Reflect)
  texture {
    pigment { color srgb C }
    normal { bumps .045 scale <.005,.28,.05> }
    finish { diffuse .54 specular Shine roughness .035 metallic .48 reflection { Reflect metallic .45 } ambient .03 }
  }
#end
#declare Walnut = texture {
  pigment { wood turbulence .11 octaves 3 color_map {
    [0 color srgb <.27,.14,.081>] [.34 color srgb <.40,.222,.128>]
    [.66 color srgb <.50,.302,.183>] [1 color srgb <.59,.361,.204>]
  } scale <.07,1,.16> rotate <0,0,17> }
  normal { wrinkles .028 scale <.023,.22,.025> }
  finish { diffuse .75 specular .18 roughness .09 }
}
#declare Maple = texture {
  pigment { wood turbulence .07 color_map {
    [0 color srgb <.69,.49,.315>] [.35 color srgb <.74,.54,.37>]
    [.72 color srgb <.79,.60,.435>] [1 color srgb <.84,.66,.49>]
  } scale <.09,.65,.19> rotate <0,0,17> }
  normal { bumps .045 scale <.055,.19,.035> }
  finish { diffuse .78 specular .18 roughness .09 }
}
#declare Paper = Surface(<.89,.82,.67>,.095,.12)
#declare Cream = Surface(<.96,.91,.80>,.14,.13)
#declare DraftGrid = Surface(<.49,.53,.46>,.12,.11)
#declare StudyGrid = Surface(<.50,.56,.46>,.10,.15)
#declare WarmGrid = Surface(<.64,.57,.40>,.10,.15)
#declare BenchGrid = Surface(<.48,.55,.50>,.08,.08)
#declare PageEdge = Surface(<.60,.53,.39>,.08,.07)
#declare Ink = Surface(<.10,.17,.16>,.08,.15)
#declare Keys = Surface(<.14,.16,.15>,.17,.055)
#declare Sage = Surface(<.37,.49,.42>,.2,.085)
#declare Forest = Surface(<.16,.31,.25>,.16,.09)
#declare Rust = Surface(<.63,.26,.16>,.22,.075)
#declare Brass = Metal(<.67,.49,.23>,.55,.14)
#declare Alloy = Metal(<.43,.47,.46>,.42,.075)
#declare Graphite = Metal(<.16,.21,.21>,.40,.10)
#declare Glass = texture {
  pigment { color rgbf <.76,.91,.86,.94> }
  finish { diffuse .018 specular .70 roughness .018 reflection { .025,.26 fresnel on } conserve_energy }
}

#macro Layer(Number)
  #if (RenderPass > 0 & RenderPass != Number) no_image #end
#end
#macro Block(A,B,R,M)
  #local Lo = A;
  #local Hi = B;
  #local Radius = min(R,(Hi.x-Lo.x)*.49,(Hi.y-Lo.y)*.49,(Hi.z-Lo.z)*.49);
  object { Round_Box(Lo,Hi,Radius,0) texture { M } }
#end
#macro ThinSheet(W,D,Color)
  Block(<-W/2,0,-D/2>,<W/2,.021,D/2>,.008,Color)
#end
#macro Slab(SurfaceTexture, EdgeTexture, ColorStrip)
  union {
    Block(<-3.97,-.45,-2.83>,<3.97,-.04,2.83>,.16,EdgeTexture)
    Block(<-3.89,-.07,-2.75>,<3.89,.008,2.75>,.04,SurfaceTexture)
    Block(<-3.76,-.27,-2.832>,<3.76,-.251,-2.810>,.007,ColorStrip)
    Block(<3.934,-.27,-2.61>,<3.953,-.251,2.61>,.007,ColorStrip)
    Layer(1)
  }
#end
#macro Screw(X,Y,Z,Size)
  union {
    cylinder { 0,y*.036,Size texture { Graphite } }
    cylinder { y*.036,y*.053,Size*.89 texture { Alloy } }
    box { <-Size*.63,.053,-.009>,<Size*.63,.056,.009> texture { Ink } rotate <0,21,0> }
    translate <X,Y,Z>
  }
#end
#macro Plate(W,H,Screen,Angle)
  // XY is screen-local, with the captured image looking toward -Z.
  union {
    Block(<-W/2-.10,-.11,-.055>,<W/2+.10,H+.13,.13>,.043,Graphite)
    Block(<-W/2-.039,-.035,-.062>,<W/2+.039,H+.040,-.044>,.007,Ink)
    box {
      <-W/2,0,-.066>,<W/2,H,-.063>
      texture {
        pigment { image_map { png Screen map_type 0 interpolate 2 once } scale <W,H,1> translate <-W/2,0,0> }
        finish { ambient 0 diffuse .23 emission .74 }
      }
    }
    sphere { <0,H+.076,-.056>,.022 texture { Alloy } }
    rotate <Angle,0,0>
  }
#end
#macro Laptop(W,Screen)
  #local Body=W+.24;
  #local Depth=1.99*W/3.60;
  union {
    Block(<-Body/2,0,-Depth>,<Body/2,.15,.15>,.055,Alloy)
    Block(<-W*.452,.147,-Depth*.68>,<W*.452,.166,-Depth*.09>,.024,Graphite)
    #local Row=0;
    #while (Row<5)
      #local Key=0;
      #while (Key<13)
        #local X=(Key-6)*W*.063;
        #local Z=-Depth*(.145+.103*Row);
        Block(<X-W*.025,.167,Z-.058>,<X+W*.025,.195,Z+.053>,.014,Keys)
        #local Key=Key+1;
      #end
      #local Row=Row+1;
    #end
    Block(<-W*.155,.151,-Depth*.945>,<W*.155,.164,-Depth*.713>,.022,Alloy)
    cylinder { <-W*.43,.168,.04>,<W*.43,.168,.04>,.053 texture { Graphite } }
    object { Plate(W,W*688/1100,Screen,13) translate <0,.228,.025> }
  }
#end
#macro DiagramSheet(W,D,Tint)
  union {
    ThinSheet(W,D,Cream)
    #local J = 1;
    #while(J<9)
      #local Z = D*(J/10-.5);
      box { <-W*.41,.022,Z>,<W*.405,.024,Z+.004> texture { Tint } }
      #local J=J+1;
    #end
    #local J = 1;
    #while(J<10)
      #local X = W*(J/11-.5);
      box { <X,.022,-D*.39>,<X+.004,.024,D*.39> texture { Tint } }
      #local J=J+1;
    #end
    #local Start=<-W*.23,.026,-D*.22>;
    #local Middle=<-W*.23,.026,D*.16>;
    #local End=<W*.22,.026,D*.16>;
    cylinder { Start,Middle,.011 texture { Ink } }
    cylinder { Middle,End,.011 texture { Ink } }
    cylinder { End,<W*.22,.026,-D*.18>,.011 texture { Ink } }
    #local J=0;
    #while(J<3)
      cylinder { <(J-1)*W*.22,.025,-D*.18>,<(J-1)*W*.22,.029,-D*.18>,.036 texture { Tint } }
      #local J=J+1;
    #end
  }
#end
#macro Pencil(Length,M)
  union {
    cylinder { 0,x*(Length-.18),.044 texture { M } }
    cone { x*(Length-.18),.044,x*(Length-.027),.015 texture { Maple } }
    cone { x*(Length-.027),.015,x*Length,0 texture { Ink } }
    cylinder { 0,x*.09,.045 texture { Brass } }
    cylinder { -x*.075,0,.042 texture { Rust } }
  }
#end
#macro Book(W,D,H,M)
  union {
    Block(<-W/2,0,-D/2>,<W/2,.041,D/2>,.019,M)
    Block(<-W*.466,.037,-D*.463>,<W*.466,H-.039,D*.477>,.016,Paper)
    Block(<-W/2,H-.05,-D/2>,<W/2,H,D/2>,.020,M)
    Block(<-W/2,0,D*.452>,<W/2,H,D/2>,.017,M)
    #local I=.065;
    #while (I<H-.055)
      box { <-W*.446,I,-D*.467>,<W*.445,I+.003,-D*.463> texture { PageEdge } }
      #local I=I+.025;
    #end
  }
#end
