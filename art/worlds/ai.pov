#include "materials.inc"

#declare DarkSteel = Metal(<.23,.29,.28>,.42,.13)
Slab(DarkSteel,Graphite,Brass)

union {
  // A mounted chassis sunk into the floor, with individually inset fins.
  Block(<-3.43,.008,.57>,<-2.11,.19,2.20>,.065,Graphite)
  Block(<-3.30,.188,.70>,<-2.23,.33,2.09>,.038,Alloy)
  #local I=0;
  #while (I<10)
    #local T=.76+I*.126;
    Block(<-3.24,.325,T>,<-2.29,.69,T+.058>,.015,Graphite)
    #local I=I+1;
  #end
  Screw(-3.47,.01,.41,.077) Screw(-2.04,.01,2.20,.077)
  Screw(3.49,.01,2.41,.092) Screw(3.49,.01,-2.39,.092)
  #local I=0;
  #while(I<3)
    #local Z=-2.08+I*.32;
    Block(<-3.39,.015,Z>,<-.88,.074,Z+.177>,.024,Graphite)
    Block(<-3.17,.072,Z+.052>,<-1.25,.083,Z+.070>,.007,Brass)
    #local I=I+1;
  #end
  union {
    cylinder { 0,y*.095,1.07 texture { Graphite } }
    cylinder { y*.093,y*.180,.92 texture { DarkSteel } }
    torus { .88,.025 texture { Brass } translate y*.182 }
    cylinder { y*.18,y*.37,.45 texture { Alloy } }
    cylinder { y*.358,y*.46,.35 texture { Graphite } }
    translate <1.82,.015,-.77>
  }
  Layer(1)
}
union {
  // A directional display and a refractive laboratory specimen.
  union {
    Block(<-1.84,0,-.52>,<1.84,.13,.42>,.043,Graphite)
    Block(<-.43,.095,-.24>,<.43,.52,.24>,.043,Alloy)
    object { Plate(3.60,3.60*1400/2560,"ai.png",9) translate <0,.48,-.16> }
    translate <-.64,.017,1.68>
  }
  union {
    sphere { <0,.99,0>,.70 texture { Glass } interior { ior 1.46 fade_distance .9 fade_power 2 fade_color <.82,.93,.89> } }
    sphere { <0,1.01,0>,.23 texture { pigment { color srgb <.84,.71,.38> } finish { diffuse .43 specular .47 roughness .032 emission .23 } } }
    #local N=0;
    #while(N<7)
      #local A=N*(2*pi/7);
      #local R=.34+.027*mod(N,3);
      sphere { <cos(A)*R,1+.13*sin(A*2),sin(A)*R>,.047 texture { Brass } }
      #local N=N+1;
    #end
    torus { .845,.022 texture { Brass } rotate <18,0,-23> translate <0,1.02,0> }
    torus { .887,.018 texture { Alloy } rotate <64,0,25> translate <0,1.02,0> }
    sphere { <.808,1.15,.12>,.050 texture { Brass } }
    translate <1.82,.015,-.77>
  }
  Layer(2)
}
