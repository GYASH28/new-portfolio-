#include "materials.inc"

#declare SageWood = texture {
  pigment { granite color_map {
    [0 color srgb <.31,.43,.35>] [.55 color srgb <.42,.56,.46>] [1 color srgb <.57,.64,.51>]
  } scale .12 }
  normal { bumps .065 scale .025 }
  finish { diffuse .81 specular .12 roughness .12 }
}
Slab(SageWood,Sage,Brass)

union {
  // Three full blocks of paper with binding and spine, grounded on the reading table.
  object { Book(1.46,1.0,.21,Forest) rotate <0,13,0> translate <-2.71,.01,1.33> }
  object { Book(1.32,.93,.18,Rust) rotate <0,-9,0> translate <-2.68,.218,1.31> }
  object { Book(1.16,.86,.15,Paper) rotate <0,16,0> translate <-2.61,.394,1.32> }
  union {
    // Two hinged pages and a darker cloth binding.
    Block(<-1.37,0,-.87>,<1.37,.061,.87>,.037,Forest)
    object { ThinSheet(1.30,1.65,Paper) rotate <0,0,-3> translate <-.66,.099,0> }
    object { DiagramSheet(1.30,1.65,StudyGrid) rotate <0,0,-5> translate <-.66,.116,0> }
    object { DiagramSheet(1.31,1.66,WarmGrid) rotate <0,0,5> translate <.66,.110,0> }
    cylinder { <0,.085,-.81>,<0,.085,.82>,.023 texture { Brass } }
    object { Pencil(1.28,Rust) rotate <0,-13,0> translate <-.27,.211,-.72> }
    rotate <0,-9,0> translate <-1.54,.023,-1.29>
  }
  union {
    cylinder { 0,y*.11,.43 texture { Brass } }
    cylinder { y*.09,<-.13,1.52,.11>,.041 texture { Brass } }
    sphere { <-.13,1.51,.11>,.073 texture { Graphite } }
    cylinder { <-.13,1.51,.11>,<-.60,1.89,-.22>,.034 texture { Brass } }
    union {
      difference {
        cone { <0,.01,0>,.40,<0,.29,0>,.20 }
        cone { <0,-.021,0>,.361,<0,.278,0>,.16 }
        texture { Forest }
      }
      torus { .385,.018 texture { Brass } }
      sphere { <0,.079,0>,.13 texture { pigment { color srgb <.97,.85,.60> } finish { diffuse .31 emission .30 } } }
      rotate <11,0,-24> translate <-.60,1.74,-.22>
    }
    translate <2.90,.009,1.77>
  }
  Layer(1)
}
union {
  // Tablet in a milled desk cradle. The screen uses the supplied Lernio capture.
  Block(<-1.97,0,-.33>,<1.97,.159,.36>,.047,Forest)
  Block(<-1.65,.151,-.13>,<1.65,.218,.15>,.025,Brass)
  object { Plate(3.66,3.66*688/1100,"education.png",15) translate <0,.23,-.02> }
  rotate <0,-7,0> translate <.40,.03,.54>
  Layer(2)
}
