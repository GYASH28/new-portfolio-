#include "materials.inc"

#declare BenchTop = Metal(<.39,.43,.39>,.38,.09);
Slab(BenchTop,Graphite,Brass)
#declare Pcb = Surface(<.10,.31,.22>,.24,.055)
#declare Solder = Metal(<.64,.68,.61>,.43,.11)

union {
  #local Row=0;
  #while(Row<6)
    #local Column=0;
    #while(Column<21)
      #local HoleX=-3.58+Column*.341;
      #local HoleZ=-2.50+Row*.227;
      cylinder { <HoleX,.008,HoleZ>,<HoleX,.019,HoleZ>,.057 texture { Ink } }
      torus { .059,.008 texture { Graphite } translate <HoleX,.021,HoleZ> }
      #local Column=Column+1;
    #end
    #local Row=Row+1;
  #end
  Screw(-3.53,.01,-2.43,.13)
  Screw(3.52,.01,-2.43,.13)
  Screw(-3.53,.01,2.43,.13)
  Screw(3.52,.01,2.43,.13)
  object { DiagramSheet(1.83,1.43,BenchGrid) rotate <0,12,0> translate <2.46,.027,-1.51> }
  // Tin-lined vias, coherent traces, DIP pins and a bus terminal.
  union {
    Block(<-1.50,0,-.78>,<1.50,.078,.78>,.054,Pcb)
    Screw(-1.29,.081,-.61,.074) Screw(1.28,.081,.61,.074)
    #local I=0;
    #while(I<12)
      #local U=-1.21+I*.199;
      torus { .034,.011 texture { Brass } translate <U,.088,-.61> }
      torus { .034,.011 texture { Brass } translate <U,.088,.61> }
      #if(I<8)
        #local V=-.63+I*.16;
        cylinder { <U,.091,.61>,<U,.091,.385>,.012 texture { Brass } }
        cylinder { <U,.091,.385>,<V,.091,.279>,.011 texture { Brass } }
        cylinder { <V,.091,.279>,<V,.091,.225>,.011 texture { Brass } }
        Block(<V-.032,.085,-.31>,<V+.032,.151,.31>,.012,Solder)
      #end
      #local I=I+1;
    #end
    Block(<-.74,.129,-.24>,<.65,.29,.24>,.025,Keys)
    cylinder { <-.61,.292,-.12>,<-.61,.299,-.12>,.045 texture { Alloy } }
    #local I=0;
    #while(I<3)
      #local U=.94+I*.17;
      cylinder { <U,.08,.28>,<U,.28,.28>,.061 texture { Graphite } }
      cylinder { <U,.279,.28>,<U,.293,.28>,.058 texture { Alloy } }
      #local I=I+1;
    #end
    Block(<-1.40,.08,-.33>,<-1.09,.28,.32>,.022,Alloy)
    Block(<-1.42,.13,-.22>,<-1.399,.235,.23>,.010,Ink)
    rotate <0,-10,0> translate <-1.43,.033,-1.18>
  }
  // A bench driver on the right, with fluted handle and metal ferrule.
  union {
    cylinder { <-.60,.14,0>,<.58,.14,0>,.138 texture { Rust } }
    sphere { <-.584,.14,0>,.138 texture { Rust } }
    cylinder { <.50,.14,0>,<.69,.14,0>,.116 texture { Brass } }
    cylinder { <.69,.14,0>,<1.37,.14,0>,.046 texture { Alloy } }
    cone { <1.37,.14,0>,.046,<1.51,.14,0>,.021 texture { Graphite } }
    rotate <0,-23,0> translate <1.99,.018,.32>
  }
  Layer(1)
}
union {
  object { Laptop(3.07,"engineering.png") rotate <0,-9,0> translate <-.57,.028,2.01> }
  Layer(2)
}
