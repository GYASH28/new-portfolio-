#include "materials.inc"

Slab(Maple, Walnut, Brass)

union {
  Block(<-3.27,.008,-1.96>,<1.43,.038,2.23>,.037,Surface(<.24,.32,.29>,.14,.10))
  // A shallow sample rack holds real material swatches upright.
  union {
    Block(<-.73,0,-.31>,<.73,.13,.31>,.044,Walnut)
    #local S=0;
    #while (S<4)
      #switch (S)
        #case (0) #local Swatch = Rust; #break
        #case (1) #local Swatch = Cream; #break
        #case (2) #local Swatch = Sage; #break
        #else #local Swatch = Brass;
      #end
      object { Round_Box(<-.35,0,-.034>,<.35,.70,.034>,.025,0)
        texture { Swatch } rotate <11,0,0> translate <-.38+S*.24,.103,-.10+S*.097> }
      #local S=S+1;
    #end
    rotate <0,13,0> translate <2.64,0,1.69>
  }
  object { DiagramSheet(2.05,1.55,DraftGrid) rotate <0,13,0> translate <2.14,.021,-1.40> }
  object { ThinSheet(1.62,1.26,Paper) rotate <0,-14,0> translate <2.44,.009,-1.38> }
  object {
    Pencil(1.72,Graphite)
    rotate <0,110,0> translate <2.89,.068,-.16>
  }
  // Small weighted brass straightedge with cut-in graduations.
  union {
    Block(<0,0,-.12>,<1.74,.042,.12>,.016,Brass)
    #local I=1;
    #while(I<17)
      box { <I*.095,.043,-.11>,<I*.095+.009,.047,-.040+mod(I,2)*.039> texture { Ink } }
      #local I=I+1;
    #end
    rotate <0,-19,0> translate <-3.17,.04,-2.04>
  }
  Layer(1)
}
union {
  object { Laptop(3.55,"web.png") rotate <0,-7,0> translate <-.90,.035,1.26> }
  Layer(2)
}
