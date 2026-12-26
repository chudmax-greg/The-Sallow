// ---------- buildings a county town has and a crossroads does not ----------
// Same rules as world/building-plans.js: letters name rooms, the last row faces the road. shop picks the furniture list below. New Warwick is built from these.
{const N=(n,r)=>Array(n).fill(r),
  // a 25-foot brick shop with rooms over it. Four trades share the plan and nothing else
  storefront=(name,shop,sign,out,up)=>({name,loot:3,yard:'shop',shop,party:1,...(up?{st:2,stairs:{up:[9,7],top:[1,7]},up:['###########',...N(5,'#AAAA#BBBB#'),'###+###+###',...N(3,'#hhhhhhhhh#'),'###+#######',...N(5,'#DDDDDDDDD#'),'###########']}:{}),
    ground:['###+#######',...N(2,'#KKKKK#OOO#'),'#KKKKK+OOO#',...N(2,'#KKKKK#OOO#'),'###+#######',...N(up?8:9,'#SSSSSSSSS#'),'#####+#####'],out:{roof:'flat',rise:0,parapet:60,wall:'brick',sign,show:1,cornice:'metal',...out}});
Object.assign(PLANS,{
  tavern:{name:'Tavern',loot:4,st:2,yard:'shop',shop:'tavern',stairs:{up:[13,7],top:[1,7]},ground:['###+###########',...N(2,'#EEEEEE#KKKKKK#'),'#EEEEEE+KKKKKK#',...N(2,'#EEEEEE#KKKKKK#'),'####+####+#####',...N(10,'#ZZZZZZZZZZZZZ#'),'#######+#######'],
    up:['###############',...N(5,'#AAAA#BBBB#CCC#'),'###+####+###+##',...N(3,'#hhhhhhhhhhhhh#'),'###+####+###+##',...N(6,'#DDDD#FFFF#TTT#'),'###############'],
    out:{roof:'flat',rise:0,parapet:58,wall:'brick',sign:'THE SALLOW LANTERN',show:1,cornice:'brick',porch:{x0:10,x1:470,out:40,beam:116,rise:10,shape:'shed',posts:5,kind:'square',bare:1}}},
  // stone, columns and a council room over it. Most of the floor is for waiting on
  townhall:{name:'Town hall',loot:5,st:2,yard:'shop',shop:'townhall',stairs:{up:[17,8],top:[1,8]},ground:['##########+########',...N(3,'#OOOOOOO#KKK#QQQQQ#'),...N(3,'#OOOOOOO#KKK#QQQQQ#'),'####+####+#####+###',...N(8,'#LLLLLLLLLLLLLLLLL#'),'#########+#########'],
    up:['###################',...N(6,'#RRRRRRRRRRR#OOOOO#'),'#####+########+####',...N(3,'#hhhhhhhhhhhhhhhhh#'),'#####+########+####',...N(4,'#KKKKKKKKKKK#QQQQQ#'),'###################'],
    out:{roof:'flat',rise:0,parapet:64,wall:'ashlar',carve:'TOWN HALL',columns:1,tallWin:1,cornice:'metal',stoop:'wide'}},
  // the oven takes up most of the back
  bakery:{name:'Bakery',loot:3,yard:'shop',shop:'bakery',ground:['####+########',...N(3,'#EEEEEEE#KKK#'),'#EEEEEEE+KKK#',...N(3,'#EEEEEEE#KKK#'),'####+########',...N(6,'#SSSSSSSSSSS#'),'######+######'],
    out:{roof:'flat',rise:0,parapet:58,wall:'brick',sign:'BAKERY',show:1,cornice:'brick',awning:1}},
  // the front is the platform side
  station:{name:'Train station',loot:4,yard:'shop',shop:'station',ground:['####+############+###',...N(4,'#OOOOOO#KKKKKKKKKKKK#'),'###+#######+#########',...N(6,'#LLLLLLLLLLLLLLLLLLL#'),'##########+##########'],
    out:{roof:'hip',rise:60,tallWin:1,chim:'mid',stoop:'wide',porch:{x0:-8,x1:680,out:50,beam:116,rise:14,shape:'hip',posts:7,kind:'turned',bare:1,floor:'slab',sign:'WARWICK'}}},
  // somebody\'s big house, with a number on every bedroom door
  boarding:{name:'Boarding house',loot:5,st:2,yard:'house',shop:'boarding',stairs:{up:[15,7],top:[1,7]},ground:['####+############',...N(2,'#EEEEEEE#ddddddd#'),'#EEEEEEE+ddddddd#',...N(2,'#EEEEEEE#ddddddd#'),'#####+####+######',...N(3,'#sssssss#hhhhhhh#'),'#sssssss+hhhhhhh#',...N(4,'#sssssss#hhhhhhh#'),'###########+#####'],
    up:['#################',...N(5,'#AAAA#BBBB#CCCCC#'),'###+####+####+###',...N(3,'#hhhhhhhhhhhhhhh#'),'###+####+####+###',...N(4,'#DDDD#FFFF#TTTTT#'),'#################'],
    out:{roof:'side',rise:72,porch:{x0:4,x1:540,out:44,beam:102,rise:22,shape:'shed',posts:6,kind:'turned',sign:'ROOMS'}}},
  // everything the town cannot replace gets mended here
  workshop:{name:'Repair shop',loot:4,yard:'barn',shop:'workshop',ground:['###+#############',...N(3,'#KKKKKK#OOOOOOOO#'),'###+#######+#####',...N(7,'#UUUUUUUUUUUUUUU#'),'####+############'],
    out:{roof:'gable',rise:96,wall:'batten',gable:'same',bay:[236,520],gableSign:'REPAIRS'}},
  butcher:storefront('Butcher','butcher','BUTCHER',{cornice:'brick',awning:1}),
  drygoods:storefront('Dry goods','drygoods','DRY GOODS',{parapet:66},1),
  gunsmith:storefront('Gunsmith','gunsmith','GUNSMITH',{cornice:'brick',parapet:52},1),
  herald:storefront('Newspaper office','herald','HERALD',{parapet:70}),
  laundry:storefront('Laundry','laundry','LAUNDRY',{cornice:'brick',parapet:48}),
  lumber:{name:'Lumber shed',loot:2,yard:'barn',shop:'lumber',ground:['##+#########',...N(3,'#OOO#KKKKKK#'),'##+####+####',...N(7,'#UUUUUUUUUU#'),'######+#####'],
    out:{roof:'side',rise:52,wall:'batten',door:'plank',barnDoor:1}},
  // a freight shed like any other along the line
  depot:{name:'Freight shed',loot:4,yard:'barn',shop:'depot',ground:['################+##',...N(5,'#KKKKKKKKKKKKK#OOO#'),'#KKKKKKKKKKKKK+OOO#',...N(5,'#KKKKKKKKKKKKK#OOO#'),'#########+#########'],
    out:{roof:'side',rise:58,wall:'batten',door:'plank',barnDoor:1}}})}
PLANS.trading={...PLANS.general,name:'Trading post',shop:'trading',out:{...PLANS.general.out,sign:'TRADING POST'}};
Object.assign(FOOT,{BakeOven:[78,26],BreadRack:[44,16],MeatRail:[60,18],ChopBlock:[34,24],GunRack:[56,14],ClothShelf:[60,14],PrintPress:[52,30],TypeCase:[46,18],TicketDesk:[72,20],FlourStack:[52,24],CouncilTable:[104,34]});
for(const k of ['FlourStack','ChopBlock','BreadRack'])FOOT_PLAIN.add(k);
Object.assign(WORKPLACES,{
  tavern:{pool:{n:['BackBar/Cabinet/TAVERN','RadioSet'],mid:['bar:Counter','tables:CafeTable'],any:['CoatTree','Bench','Piano']},kitchen:{n:['Range','KitchenSink','Cupboard/Cabinet/PANTRY'],mid:['Table'],any:['Keg','Sacks']},stock:{n:['BottleShelf/Shelf/TAVERN','BareShelf'],any:['Keg','Keg','Keg','PackCrate/Crate/TAVERN']},
    bed:{n:['bed:BedMade,BedPlain,CotFrame',['Bureau/Dresser/UPSTAIRS','Wardrobe/Wardrobe/UPSTAIRS']],any:['Chair']},hall:{n:['CoatTree'],any:['Bench']}},
  townhall:{lobby:{n:['TallClock'],mid:['teller:TicketDesk'],any:['Bench','Bench','Bench','CoatTree']},office:{n:['Bookcase/Bookshelf/TOWN HALL',['TallClock','Safe']],mid:['Table'],any:['WritingDesk/Desk/TOWN HALL','Armchair','Chair']},stock:{n:['BareShelf/Shelf/TOWN HALL'],any:['PackCrate','PackCrate']},school:{n:['Bookcase/Bookshelf/TOWN HALL','Heater','GlobeStand'],mid:['CouncilTable'],any:['Bench','Bench','Chair','CoatTree']},hall:{n:['CoatTree','Bookcase'],any:['Bench']}},
  bakery:{shop:{n:['BreadRack/Shelf/BAKERY','BreadRack'],mid:['counter:CounterTill,Counter'],any:['Bench','CoatTree']},kitchen:{n:['BakeOven','BreadRack/Shelf/BAKERY'],mid:['Table'],any:['FlourStack','WoodBox','Washtub']},stock:{n:['BareShelf'],any:['FlourStack','FlourStack','Sacks']}},
  station:{lobby:{n:['TallClock','Heater'],mid:['teller:TicketDesk'],any:['Bench','Bench','Bench','SteamerTrunk/Trunk/STATION']},office:{n:['WritingDesk/Desk/STATION','Bookcase'],any:['Chair','CoatTree']},stock:{n:['BareShelf/Shelf/STATION'],any:['SteamerTrunk/Trunk/STATION','PackCrate','SteamerTrunk','PackCrate/Crate/STATION','Keg']}},
  boarding:{dining:{n:['Sideboard/Cabinet/HOUSE'],mid:['tables:CafeTable'],any:['TallClock']},bed:{n:['bed:BedMade,BedRed,BedPlain',['Bureau/Dresser/UPSTAIRS','Wardrobe/Wardrobe/UPSTAIRS']],any:[['SteamerTrunk','Chair']]}},
  workshop:{bay:{n:['Workbench/Desk/WORKSHOP','Workbench','OilRack'],any:['WagonWheel','TireStack','PackCrate/Crate/WORKSHOP','OilBarrel','Keg','WagonWheel'],mid:['Anvil']},stock:{n:['BareShelf/Shelf/WORKSHOP'],any:['PackCrate','WagonWheel','TireStack']},office:{n:['cot:CotFrame','NightStand','Bureau/Dresser/HOUSE'],any:['Chair','WritingDesk']}},
  butcher:{shop:{n:['MeatRail','MeatRail'],mid:['counter:CounterTill,GlassCase','ChopBlock'],any:['Bench']},stock:{n:['MeatRail/Icebox/BUTCHER','Icebox'],any:['Washtub','Keg','ChopBlock']},office:{n:['Bureau/Dresser/HOUSE'],any:['Chair']}},
  drygoods:{shop:{n:['ClothShelf/Shelf/OUTFITTER','ClothShelf'],mid:['counter:CounterTill,Counter'],any:['DressForm','DressForm','GlassCase','Chair']},stock:{n:['ClothShelf','Sewing'],any:['PackCrate/Crate/OUTFITTER','PackCrate']},office:{n:['Sewing'],any:['Chair','DressForm']}},
  gunsmith:{shop:{n:['GunRack/Cabinet/GUNSMITH','GunRack'],mid:['counter:CounterTill,GlassCase'],any:['Keg','Bench']},stock:{n:['Workbench/Desk/GUNSMITH'],any:['PackCrate','Keg','PackCrate/Crate/GUNSMITH']},office:{n:['Safe'],any:['Chair']}},
  herald:{shop:{n:['TypeCase','TypeCase/Desk/HERALD'],mid:['PrintPress','PrintPress'],any:['WritingDesk','BookStack','PackCrate']},stock:{n:['BareShelf/Shelf/HERALD','TypeCase'],any:['BookStack','PackCrate','BookStack']},office:{n:['Bookcase/Bookshelf/HERALD'],any:['WritingDesk','Chair']}},
  laundry:{shop:{n:['Range','ClothShelf'],mid:['counter:Counter,Counter'],any:['Washtub','Washtub','Basket','Washtub','Basket']},stock:{n:['ClothShelf'],any:['Washtub','Basket','PackCrate']},office:{n:['Sewing'],any:['Chair']}},
  lumber:{bay:{n:['Workbench','Workbench'],any:['PackCrate','Keg','WagonWheel','PackCrate','WoodBox']},stock:{n:['BareShelf'],any:['PackCrate','Keg']},office:{n:['WritingDesk'],any:['Chair']}},
  trading:{shop:{n:['StoreShelf','GunRack','BareShelf'],mid:['counter:CounterTill,Counter','GlassCase'],any:['Keg','Sacks','PackCrate','Keg','Bench','OilBarrel']},stock:{n:['BareShelf','StoreShelf'],any:['PackCrate','PackCrate','Sacks','Keg','Keg']},office:{n:['Safe'],any:['WritingDesk','Chair']}},
  depot:{stock:{n:['BareShelf/Shelf/STATION','FlourStack'],any:['PackCrate','FlourStack','PackCrate/Crate/STATION','Sacks','FlourStack','OilBarrel','PackCrate','Keg'],mid:['FlourStack']},office:{n:['WritingDesk/Desk/STATION'],any:['Chair']}}});
