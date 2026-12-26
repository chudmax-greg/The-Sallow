// ---------- how much floor each piece of furniture takes ----------
// Each piece is a box on the floor: how wide it is and how deep, in pixels (1px = 1 inch), measured back from where its front feet stand.
// A new piece needs a line here or it can be walked through. Small things you would just step over are left out on purpose: stool, basket, candle box, knocked-over chair, rugs.
const FOOT={
  /* new art, by picture name */
  Range:[50,24],Cupboard:[42,16],Icebox:[26,20],Table:[60,28],Chair:[18,14],WaterStand:[18,14],WoodBox:[22,14],
  Piano:[58,24],Bookcase:[34,14],Settee:[56,24],OvalTable:[32,20],Armchair:[28,24],WritingDesk:[42,22],RadioSet:[26,14],Heater:[26,20],Couch:[68,26],LowTable:[38,14],Rocker:[24,18],SteamerTrunk:[36,18],TallClock:[20,14],CoatTree:[18,8],
  PackCrate:[24,16],OilBarrel:[22,16],ShelfDown:[62,16],Bench:[46,10],Sewing:[34,18],Cradle:[34,16],
  Hoosier:[40,18],GasRange:[30,20],KitchenSink:[44,18],Phonograph:[22,16],Sideboard:[54,16],DiningTable:[70,30],Hearth:[64,14],BookStack:[14,10],BedMade:[54,66],CotFrame:[36,60],NightStand:[18,12],Bureau:[38,16],Wardrobe:[40,18],Basin:[24,14],Toilet:[20,18],Tub:[60,24],
  /* turned sideways: as wide as they are deep */
  ArmchairEast:[28,24],ArmchairWest:[28,24],RockerEast:[30,18],RockerWest:[30,18],BureauEast:[18,36],BureauWest:[18,36],
  /* shops, school and barn */
  Counter:[72,20],CounterTill:[72,20],StoreShelf:[60,14],BareShelf:[60,14],GlassCase:[56,20],SodaFountain:[92,22],BackBar:[80,14],CafeTable:[28,22],Keg:[22,16],Sacks:[34,16],Hay:[44,22],Workbench:[62,22],FeedBin:[48,20],SchoolDesk:[26,24],GlobeStand:[16,12],DressForm:[16,10],Washtub:[26,18],HangRack:[44,12],StallSide:[118,8],Pew:[138,12],Altar:[72,18],Pulpit:[26,18],TellerCage:[92,20],DepositBoxes:[62,14],Safe:[38,22],PoolTable:[86,44],Still:[48,22],BottleShelf:[60,14],TallShelf:[68,14],DeskBell:[72,20],Forge:[78,26],Anvil:[30,16],WagonWheel:[34,10],TireStack:[28,20],OilRack:[42,16],Organ:[60,22],MangerEast:[24,34],MangerWest:[24,34],
  /* old art, by kind */
  Cabinet:[36,18],Shelf:[36,16],Bookshelf:[38,16],Crate:[30,18],Trunk:[42,20],Dresser:[42,18],Washstand:[32,16],Wardrobe:[42,20],Desk:[36,20],IronBed:[38,52],Footlocker:[38,18]};
