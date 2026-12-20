// Sample clipboards, comments and stickies, plus loading and saving state

/* ---------- seed ---------- */
const T=Date.now(),hr=h=>T-h*36e5;
const WM=f=>`https://upload.wikimedia.org/wikipedia/commons/thumb/${f}`;
const SEED=[
  {id:'blonde',by:'you',d:2,kind:'spotify',size:'t',style:'cover',url:'https://open.spotify.com/album/3mH6qwIy9crq0I9YQbOuDf',stype:'album',eid:'3mH6qwIy9crq0I9YQbOuDf',title:'Blonde',sub:'Frank Ocean',image:'https://image-cdn-fa.spotifycdn.com/image/ab67616d0000b273c5649add07ed3720be9d5526',
    fav:31,favBy:['theo','ana','maya'],
    c:[{id:'b1',by:'theo',at:hr(52),text:'self control outro is the best two minutes of music ever made and i will not be taking questions',likes:9},
       {id:'b2',by:'you',at:hr(50),re:'b1',text:'@theo the last minute of it. every single time',likes:2},
       {id:'b3',by:'ana',at:hr(7),text:'white ferrari on a night drive >>>',likes:4},
       {id:'b4',by:'jules',at:hr(1),text:'this cover blown up this big is doing something to me'}]},
  {id:'star',by:'you',d:1,kind:'youtube',size:'w',style:'embed',url:'https://www.youtube.com/watch?v=0S43IwBF0uM',eid:'0S43IwBF0uM',title:'The Chemical Brothers - Star Guitar (Official Music Video)',sub:'ChemicalBrothersVEVO',
    fav:18,favBy:['leo','sam'],
    c:[{id:'s1',by:'leo',at:hr(30),text:'michel gondry made every building on this train ride a drum hit. still not over it',likes:6},
       {id:'s2',by:'maya',at:hr(28),t:62,text:'watch the power lines here'},
       {id:'s3',by:'sam',at:hr(26),t:141,text:'ok the bridge timing 😭'},
       {id:'s4',by:'jules',at:hr(25),text:'the tracks on the left are the bassline',likes:3}]},
  {id:'starry',fx:'taped',by:'you',d:3,kind:'image',size:'s',style:'photo',title:'The Starry Night, 1889',img:WM('e/ea/Van_Gogh_-_Starry_Night_-_Google_Art_Project.jpg/960px-Van_Gogh_-_Starry_Night_-_Google_Art_Project.jpg'),
    fav:12,favBy:['ana'],
    c:[{id:'n1',by:'ana',at:hr(70),text:'saw it at moma, it’s so much smaller than you’d think',likes:3},
       {id:'n2',by:'priya',at:hr(68),x:.12,y:.55,text:'the cypress is basically a flame'}]},
  {id:'doorknobs',by:'you',d:1,kind:'substack',size:'w',style:'post',url:'https://www.experimental-history.com/p/good-conversations-have-lots-of-doorknobs',cat:'Experimental History',sub:'Adam Mastroianni',title:'Good conversations have lots of doorknobs',desc:'Or "Spiderman Is My Boyfriend"',date:'2022-02-23T02:08:02.108Z',likes:5135,
    logo:'https://substackcdn.com/image/fetch/$s_!kgXQ!,f_auto,q_auto:good,fl_progressive:steep/https%3A%2F%2Fbucketeer-e05bbc84-baa3-437e-9518-adb32be77984.s3.amazonaws.com%2Fpublic%2Fimages%2F36c752b6-28bc-4862-82e8-e4d2a5f2cdbc%2Ffavicon-32x32.png',
    image:'https://substackcdn.com/image/fetch/$s_!49hf!,f_auto,q_auto:good,fl_progressive:steep/https%3A%2F%2Fbucketeer-e05bbc84-baa3-437e-9518-adb32be77984.s3.amazonaws.com%2Fpublic%2Fimages%2Fb787cd30-e319-48b3-baee-2c44909674c1_1688x1178.jpeg',
    fav:9,favBy:['priya','maya'],
    c:[{id:'d1',by:'priya',at:hr(20),text:'"giver propaganda" is sending me',likes:5},
       {id:'d2',by:'maya',at:hr(19),text:'i am a giver and i feel extremely seen and slightly attacked',likes:4},
       {id:'d3',by:'you',at:hr(18),re:'d2',text:'@maya same. i ask questions so i never have to talk'}],
    hl:[{id:'h2',by:'priya',at:hr(20),color:'pink',q:'It’s easy to assume that givers are virtuous and takers are villainous, but that’s giver propaganda.',note:'lol'},
        {id:'h1',by:'maya',at:hr(19),color:'yellow',q:'Givers think that conversations unfold as a series of invitations; takers think conversations unfold as a series of declarations.',note:'this is literally us at dinner'}]},
  {id:'wanderer',fx:'polaroid',by:'you',d:3,kind:'image',size:'t',style:'photo',title:'Wanderer above the Sea of Fog',img:WM('b/b9/Caspar_David_Friedrich_-_Wanderer_above_the_sea_of_fog.jpg/960px-Caspar_David_Friedrich_-_Wanderer_above_the_sea_of_fog.jpg'),
    fav:7,favBy:['leo'],c:[{id:'w1',by:'leo',at:hr(90),text:'my lock screen for 3 years'}]},
  {id:'pastlives',by:'you',d:2,kind:'film',size:'w',style:'still',url:'https://letterboxd.com/film/past-lives/',title:'Past Lives',year:'2023',sub:'Celine Song',desc:'After decades apart, childhood friends Nora and Hae Sung are reunited in New York for one fateful weekend.',image:'https://a.ltrbxd.com/resized/sm/upload/w5/vf/ru/qm/past-lives-1200-1200-675-675-crop-000000.jpg?v=2ff888a5e1',
    fav:24,favBy:['sam','ana','maya'],
    c:[{id:'p1',by:'ana',at:hr(40),text:'in-yun 🥲',likes:7},
       {id:'p2',by:'sam',at:hr(39),text:'that walk to the uber. i was not okay for a full day',likes:5},
       {id:'p3',by:'you',at:hr(38),re:'p2',text:'@sam the silence before it is the loudest thing in the movie'}]},
  {id:'damn',by:'you',d:0,kind:'spotify',size:'w',style:'cover',url:'https://open.spotify.com/album/4eLPsYPBmXABThSJ821sqY',stype:'album',eid:'4eLPsYPBmXABThSJ821sqY',title:'DAMN.',sub:'Kendrick Lamar',image:'https://image-cdn-ak.spotifycdn.com/image/ab67616d0000b2738b52c6b9bc4e43d873869699',
    fav:15,favBy:['theo'],
    c:[{id:'k1',by:'theo',at:hr(12),text:'DUCKWORTH. is a whole movie in four minutes',likes:6},
       {id:'k2',by:'leo',at:hr(11),text:'listened front to back then back to front. it works both ways'}]},
  {id:'tinydesk',by:'you',d:1,kind:'youtube',size:'l',style:'feed',url:'https://www.youtube.com/watch?v=QrR_gm6RqCo',eid:'QrR_gm6RqCo',title:'Mac Miller: NPR Music Tiny Desk Concert',sub:'NPR Music',
    fav:42,favBy:['jules','leo','theo'],
    c:[{id:'t1',by:'jules',at:hr(9),text:'rip mac 🕊️ this one hits different now',likes:11},
       {id:'t2',by:'leo',at:hr(8),text:'the band is so locked in',likes:3},
       {id:'t3',by:'you',at:hr(7),t:372,text:'this part'},
       {id:'t4',by:'jules',at:hr(6),t:905,text:'the way he laughs here 😭'}]},
  {id:'wave',by:'you',d:3,kind:'image',size:'w',style:'print',title:'The Great Wave off Kanagawa',img:WM('a/a5/Tsunami_by_hokusai_19th_century.jpg/1280px-Tsunami_by_hokusai_19th_century.jpg'),
    fav:20,favBy:['maya','priya'],
    c:[{id:'g1',by:'maya',at:hr(60),x:.63,y:.66,text:'mt fuji, tiny in the back',likes:2},
       {id:'g2',by:'theo',at:hr(58),text:'woodblock print. from the 1830s. come on'}]},
  {id:'mood',fx:'vintage',by:'you',d:2,kind:'film',size:'s',style:'still',url:'https://letterboxd.com/film/in-the-mood-for-love/',title:'In the Mood for Love',year:'2000',sub:'Wong Kar-wai',image:'https://a.ltrbxd.com/resized/sm/upload/1a/ox/ht/6y/in-the-mood-for-love-1200-1200-675-675-crop-000000.jpg?v=1489906ac3',
    fav:16,favBy:['leo'],c:[{id:'m1',by:'leo',at:hr(100),text:'yumeji’s theme lived in my head for a week',likes:4}]},
  {id:'nihilism',by:'you',d:0,kind:'youtube',size:'w',style:'embed',url:'https://www.youtube.com/watch?v=MBRqu0YOH14',eid:'MBRqu0YOH14',title:'Optimistic Nihilism',sub:'Kurzgesagt – In a Nutshell',
    fav:11,favBy:['priya'],
    c:[{id:'o1',by:'priya',at:hr(15),text:'i put this on whenever i’m spiraling at 2am',likes:6},
       {id:'o2',by:'sam',at:hr(14),t:318,text:'this is where it turns'},
       {id:'o3',by:'you',at:hr(13),re:'o1',text:'@priya same, it works every time'}]},
  {id:'lilies',fx:'grain',by:'you',d:1,kind:'image',size:'s',style:'photo',title:'Water Lilies, 1906',img:WM('a/aa/Claude_Monet_-_Water_Lilies_-_1906%2C_Ryerson.jpg/960px-Claude_Monet_-_Water_Lilies_-_1906%2C_Ryerson.jpg'),fav:8,favBy:['jules'],c:[]},
  {id:'rainbows',fx:'sticker',by:'you',d:2,kind:'spotify',size:'s',style:'cover',url:'https://open.spotify.com/album/5vkqYmiPBYLaalcmjujWxK',stype:'album',eid:'5vkqYmiPBYLaalcmjujWxK',title:'In Rainbows',sub:'Radiohead',image:'https://image-cdn-fa.spotifycdn.com/image/ab67616d0000b273de3c04b5fc750b68899b20a9',
    fav:22,favBy:['sam','theo'],c:[{id:'r1',by:'sam',at:hr(33),text:'weird fishes into all i need is undefeated',likes:8}]},
  {id:'perfectdays',by:'you',d:0,kind:'film',size:'w',style:'still',url:'https://letterboxd.com/film/perfect-days-2023/',title:'Perfect Days',year:'2023',sub:'Wim Wenders',desc:'Hirayama is content with his life as a toilet cleaner in Tokyo. Outside of his structured routine, he cherishes music on cassette tapes, books, and taking photos of trees.',image:'https://a.ltrbxd.com/resized/sm/upload/6t/ak/0b/ch/bKyGc7BA0fe2D3mPedUAbtKjPZO-1200-1200-675-675-crop-000000.jpg?v=316e86c854',
    fav:19,favBy:['maya','theo'],
    c:[{id:'f1',by:'maya',at:hr(4),text:'the cassette tapes. the trees. the lou reed. i want to live like him',likes:5},
       {id:'f2',by:'theo',at:hr(3),text:'komorebi 🌳'},
       {id:'f3',by:'ana',at:hr(2),text:'that last shot on his face. no words'}],
    hl:[{id:'h3',by:'theo',at:hr(3),color:'green',q:'Next time is next time. Now is now.',note:'saying this to myself all week'}]},
  {id:'almond',fx:'stamp',by:'you',d:2,kind:'image',size:'s',style:'print',title:'Almond Blossom, 1890',img:WM('6/68/Vincent_van_Gogh_-_Almond_blossom_-_Google_Art_Project.jpg/960px-Vincent_van_Gogh_-_Almond_blossom_-_Google_Art_Project.jpg'),fav:6,favBy:['ana'],c:[]},
  {id:'fuji',fx:'torn',by:'you',d:2,kind:'image',size:'w',style:'photo',title:'Fine Wind, Clear Morning',img:WM('5/57/Red_Fuji_southern_wind_clear_morning.jpg/1280px-Red_Fuji_southern_wind_clear_morning.jpg'),fav:10,favBy:['maya'],c:[]}
,
  {id:'spirited',by:'maya',d:1,kind:'film',size:'w',style:'still',url:'https://letterboxd.com/film/spirited-away/',title:'Spirited Away',year:'2001',sub:'Hayao Miyazaki',desc:'A young girl, Chihiro, becomes trapped in a strange new world of spirits.',image:'https://a.ltrbxd.com/resized/sm/upload/s7/yb/jv/eq/spirited-away-1200-1200-675-675-crop-000000.jpg?v=d89d148596',fav:21,favBy:['ana','theo'],
    c:[{id:'sa1',by:'theo',at:hr(20),text:'the train scene. barely any dialogue. perfect',likes:6},{id:'sa2',by:'ana',at:hr(19),text:'no-face deserved better'}]},
  {id:'sos',by:'maya',d:0,kind:'spotify',size:'s',style:'cover',url:'https://open.spotify.com/album/07w0rG5TETcyihsEIZR3qG',stype:'album',eid:'07w0rG5TETcyihsEIZR3qG',title:'SOS',sub:'SZA',image:'https://image-cdn-fa.spotifycdn.com/image/ab67616d0000b273bc18bdade69ec5ef0bb25b17',fav:17,favBy:['priya'],
    c:[{id:'so1',by:'priya',at:hr(1),text:'kill bill has been on repeat for a week',likes:3},{id:'so2',by:'jules',at:hr(1),text:'snooze >>>'}]},
  {id:'kiss',fx:'polaroid',by:'maya',d:0,kind:'image',size:'s',style:'photo',title:'The Kiss, 1908',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/4/40/The_Kiss_-_Gustav_Klimt_-_Google_Cultural_Institute.jpg/960px-The_Kiss_-_Gustav_Klimt_-_Google_Cultural_Institute.jpg',fav:9,favBy:['ana'],
    c:[{id:'ki1',by:'ana',at:hr(1),text:'the gold leaf in person is unreal'}]},
  {id:'tpab',by:'theo',d:3,kind:'spotify',size:'s',style:'cover',url:'https://open.spotify.com/album/7ycBtnsMtyVbbwTfJwRjSP',stype:'album',eid:'7ycBtnsMtyVbbwTfJwRjSP',title:'To Pimp A Butterfly',sub:'Kendrick Lamar',image:'https://image-cdn-fa.spotifycdn.com/image/ab67616d0000b273cdb645498cd3d8a2db4d05e1',fav:26,favBy:['leo','sam'],
    c:[{id:'tp1',by:'leo',at:hr(70),text:'alright on a loop',likes:4},{id:'tp2',by:'sam',at:hr(69),text:'the end of mortal man gave me chills'}]},
  {id:'nn',by:'theo',d:1,kind:'youtube',size:'w',style:'embed',url:'https://www.youtube.com/watch?v=aircAruvnKk',eid:'aircAruvnKk',title:'But what is a neural network? | Deep learning chapter 1',sub:'3Blue1Brown',fav:14,favBy:['priya'],
    c:[{id:'nn1',by:'priya',at:hr(20),text:'this series is the only reason i understand backprop',likes:5},{id:'nn2',by:'sam',at:hr(19),t:430,text:'the animation here'}]},
  {id:'igor',by:'jules',d:0,kind:'spotify',size:'t',style:'cover',url:'https://open.spotify.com/album/5zi7WsKlIiUXv09tbGLKsE',stype:'album',eid:'5zi7WsKlIiUXv09tbGLKsE',title:'IGOR',sub:'Tyler, The Creator',image:'https://image-cdn-ak.spotifycdn.com/image/ab67616d0000b27330a635de2bb0caa4e26f6abb',fav:23,favBy:['maya','theo'],
    c:[{id:'ig1',by:'maya',at:hr(1),text:'EARFQUAKE with the windows down',likes:4},{id:'ig2',by:'theo',at:hr(1),text:'a boy is a gun is so good'}]},
  {id:'comedy',by:'jules',d:3,kind:'youtube',size:'w',style:'embed',url:'https://www.youtube.com/watch?v=3FOzD4Sfgag',eid:'3FOzD4Sfgag',title:'Edgar Wright - How to Do Visual Comedy',sub:'Every Frame a Painting',fav:12,favBy:['leo'],
    c:[{id:'co1',by:'leo',at:hr(70),text:'hot fuzz rewatch tonight',likes:2},{id:'co2',by:'sam',at:hr(69),t:95,text:'the cuts here'}]},
  {id:'orange',by:'ana',d:2,kind:'spotify',size:'w',style:'cover',url:'https://open.spotify.com/album/392p3shh2jkxUxY2VHvlH8',stype:'album',eid:'392p3shh2jkxUxY2VHvlH8',title:'channel ORANGE',sub:'Frank Ocean',image:'https://image-cdn-ak.spotifycdn.com/image/ab67616d0000b2737aede4855f6d0d738012e2e5',fav:19,favBy:['theo','maya'],
    c:[{id:'or1',by:'theo',at:hr(45),text:'pyramids is ten minutes and every one counts',likes:5}]},
  {id:'portrait',by:'ana',d:0,kind:'film',size:'w',style:'still',url:'https://letterboxd.com/film/portrait-of-a-lady-on-fire/',title:'Portrait of a Lady on Fire',year:'2019',sub:'Céline Sciamma',desc:'On an isolated island in Brittany at the end of the eighteenth century, a female painter is obliged to paint a wedding portrait of a young woman.',image:'https://a.ltrbxd.com/resized/sm/upload/6s/c1/hx/il/portrait-of-lady-on-fire-1200-1200-675-675-crop-000000.jpg?v=9e65e80a13',fav:18,favBy:['maya','priya'],
    c:[{id:'po1',by:'maya',at:hr(1),text:'the last shot. the vivaldi. i was a wreck',likes:6},{id:'po2',by:'priya',at:hr(1),text:'the bonfire scene 🔥'}]},
  {id:'pearl',fx:'arch',by:'ana',d:3,kind:'image',size:'s',style:'print',title:'Girl with a Pearl Earring, c. 1665',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0f/1665_Girl_with_a_Pearl_Earring.jpg/960px-1665_Girl_with_a_Pearl_Earring.jpg',fav:11,favBy:['leo'],
    c:[{id:'pe1',by:'leo',at:hr(70),text:'the eyes follow you around the room'}]},
  {id:'currents',by:'sam',d:1,kind:'spotify',size:'s',style:'cover',url:'https://open.spotify.com/album/79dL7FLiJFOO0EoehUHQBv',stype:'album',eid:'79dL7FLiJFOO0EoehUHQBv',title:'Currents',sub:'Tame Impala',image:'https://image-cdn-fa.spotifycdn.com/image/ab67616d0000b2739e1cfc756886ac782e363d79',fav:20,favBy:['jules'],
    c:[{id:'cu1',by:'jules',at:hr(20),text:'let it happen is the best opener ever',likes:4},{id:'cu2',by:'theo',at:hr(19),text:'eventually 🥲'}]},
  {id:'aftersun',by:'sam',d:0,kind:'film',size:'w',style:'still',url:'https://letterboxd.com/film/aftersun/',title:'Aftersun',year:'2022',sub:'Charlotte Wells',desc:'Sophie reflects on the shared joy and private melancholy of a holiday she took with her father twenty years earlier.',image:'https://a.ltrbxd.com/resized/sm/upload/8p/e8/kc/48/aftersun-1200-1200-675-675-crop-000000.jpg?v=e57125ef44',fav:27,favBy:['ana','maya'],
    c:[{id:'af1',by:'ana',at:hr(1),text:'the under pressure scene destroyed me',likes:7},{id:'af2',by:'maya',at:hr(1),text:'i need to call my dad'}]},
  {id:'egg',by:'sam',d:3,kind:'youtube',size:'w',style:'embed',url:'https://www.youtube.com/watch?v=h6fcK_fRYaI',eid:'h6fcK_fRYaI',title:'The Egg - A Short Story',sub:'Kurzgesagt – In a Nutshell',fav:15,favBy:['priya'],
    c:[{id:'eg1',by:'priya',at:hr(70),text:'this one rewired my brain at 2am',likes:3},{id:'eg2',by:'leo',at:hr(69),t:200,text:'here'}]},
  {id:'ctrl',by:'priya',d:0,kind:'spotify',size:'t',style:'cover',url:'https://open.spotify.com/album/76290XdXVF9rPzGdNRWdCh',stype:'album',eid:'76290XdXVF9rPzGdNRWdCh',title:'Ctrl',sub:'SZA',image:'https://image-cdn-ak.spotifycdn.com/image/ab67616d0000b27306d56b057cce5797538a16d5',fav:22,favBy:['ana','maya'],
    c:[{id:'ct1',by:'ana',at:hr(1),text:'20 something closing it out 😭',likes:5},{id:'ct2',by:'maya',at:hr(1),text:'love galore!!'}]},
  {id:'jobs',by:'priya',d:1,kind:'youtube',size:'w',style:'embed',url:'https://www.youtube.com/watch?v=UF8uR6Z6KLc',eid:'UF8uR6Z6KLc',title:'Steve Jobs’ 2005 Stanford Commencement Address',sub:'Stanford',fav:13,favBy:['theo'],
    c:[{id:'jo1',by:'theo',at:hr(20),text:'stay hungry, stay foolish',likes:4},{id:'jo2',by:'sam',at:hr(19),t:540,text:'this part hits'}]},
  {id:'impression',fx:'taped',by:'priya',d:2,kind:'image',size:'s',style:'print',title:'Impression, Sunrise, 1872',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/5/59/Monet_-_Impression%2C_Sunrise.jpg/960px-Monet_-_Impression%2C_Sunrise.jpg',fav:8,favBy:['leo'],
    c:[{id:'im1',by:'leo',at:hr(45),text:'the painting that named a whole movement'}]},
  {id:'walk',fx:'pinned',by:'priya',d:3,kind:'note',size:'s',style:'note',title:'',desc:'songs for the walk to class\n· pink + white\n· let it happen\n· 20 something',fav:6,favBy:['sam'],
    c:[{id:'wa1',by:'sam',at:hr(70),text:'adding let it happen'}]},
  {id:'hozier',by:'leo',d:1,kind:'youtube',size:'w',style:'embed',url:'https://www.youtube.com/watch?v=PVjiKRfKpPI',eid:'PVjiKRfKpPI',title:'Hozier - Take Me To Church',sub:'HozierVEVO',fav:10,favBy:['jules'],
    c:[{id:'ho1',by:'jules',at:hr(20),text:'that voice live is something else'}]},
  {id:'budapest',by:'leo',d:2,kind:'film',size:'w',style:'still',url:'https://letterboxd.com/film/the-grand-budapest-hotel/',title:'The Grand Budapest Hotel',year:'2014',sub:'Wes Anderson',desc:'A legendary concierge at a famous European hotel between the wars and his friendship with a young employee.',image:'https://a.ltrbxd.com/resized/sm/upload/iz/zi/e3/3y/45AFDE44-4A07-4ADC-92B3-702BABCBBC05-1200-1200-675-675-crop-000000.jpg?v=26cded064b',fav:16,favBy:['maya'],
    c:[{id:'bu1',by:'maya',at:hr(45),text:'the color palette 🎀',likes:3},{id:'bu2',by:'sam',at:hr(44),text:'mendl’s boxes'}]},
  {id:'temeraire',by:'leo',d:0,kind:'image',size:'w',style:'photo',title:'The Fighting Temeraire, 1839',img:'https://upload.wikimedia.org/wikipedia/commons/thumb/9/94/Turner%2C_J._M._W._-_The_Fighting_T%C3%A9m%C3%A9raire_tugged_to_her_last_Berth_to_be_broken.jpg/960px-Turner%2C_J._M._W._-_The_Fighting_T%C3%A9m%C3%A9raire_tugged_to_her_last_Berth_to_be_broken.jpg',fav:7,favBy:['theo'],
    c:[{id:'te1',by:'theo',at:hr(1),text:'turner sunsets are unreal'}]},
  {id:'moonlight',by:'leo',d:3,kind:'film',size:'s',style:'still',url:'https://letterboxd.com/film/moonlight-2016/',title:'Moonlight',year:'2016',sub:'Barry Jenkins',image:'https://a.ltrbxd.com/resized/sm/upload/6x/tq/pl/q7/moonlight-2016-1200-1200-675-675-crop-000000.jpg?v=787301ae3d',fav:18,favBy:['ana'],
    c:[{id:'mo1',by:'ana',at:hr(70),text:'the diner scene',likes:4},{id:'mo2',by:'priya',at:hr(69),text:'that score'}]},
  {id:'melodrama',by:'maya',d:1,kind:'spotify',size:'t',style:'cover',url:'https://open.spotify.com/album/2B87zXm9bOWvAJdkJBTpzF',stype:'album',eid:'2B87zXm9bOWvAJdkJBTpzF',title:"Melodrama",sub:"Lorde",image:'https://image-cdn-fa.spotifycdn.com/image/ab67616d0000b273f8553e18a11209d4becd0336',fav:16,favBy:["ana", "priya"],c:[{id:'z1',by:'ana',at:hr(20),text:"green light at a party is a religious experience",likes:3},{id:'z2',by:'priya',at:hr(19),text:"liability 🥲"}]},
  {id:'lostin',by:'maya',d:2,kind:'film',size:'w',style:'still',url:'https://letterboxd.com/film/lost-in-translation/',title:"Lost in Translation",year:'2003',sub:"Sofia Coppola",desc:"Two lost souls visiting Tokyo -- the young, neglected wife of a photographer and a washed-up movie star shooting a TV commercial -- find an odd solace and pensive freedom to be real in each other's company, away from their lives in America.",image:"https://a.ltrbxd.com/resized/sm/upload/8e/sp/aj/wo/lost-in-translation-1200-1200-675-675-crop-000000.jpg?v=ca0380733b",fav:17,favBy:["theo", "jules"],c:[{id:'z3',by:'theo',at:hr(45),text:"what did he whisper",likes:3},{id:'z4',by:'jules',at:hr(44),text:"the karaoke scene"}]},
  {id:'her',by:'maya',d:4,kind:'film',size:'w',style:'still',url:'https://letterboxd.com/film/her/',title:"Her",year:'2013',sub:"Spike Jonze",desc:"In the not so distant future, Theodore, a lonely writer, purchases a newly developed operating system designed to meet the user's every need.",image:"https://a.ltrbxd.com/resized/sm/upload/cb/fz/at/20/her-1200-1200-675-675-crop-000000.jpg?v=81add3bc83",fav:14,favBy:["ana", "sam"],c:[{id:'z5',by:'ana',at:hr(90),text:"the color palette in this whole movie",likes:5},{id:'z6',by:'sam',at:hr(89),text:"the moon song 🌙"}]},
  {id:'chungking',fx:'grain',by:'maya',d:3,kind:'film',size:'s',style:'still',url:'https://letterboxd.com/film/chungking-express/',title:"Chungking Express",year:'1994',sub:"Wong Kar-Wai",desc:"Two melancholic Hong Kong policemen fall in love: one with a mysterious underworld figure, the other with a beautiful and ethereal server at a late-night restaurant.",image:"https://a.ltrbxd.com/resized/sm/upload/l9/bc/l9/1k/chungking-1200-1200-675-675-crop-000000.jpg?v=0c36cc7f71",fav:11,favBy:["leo"],c:[{id:'z7',by:'leo',at:hr(70),text:"california dreamin on repeat",likes:4}]},
  {id:'terrace',fx:'arch',by:'maya',d:2,kind:'image',size:'t',style:'photo',title:"Café Terrace at Night, 1888",img:"https://thumb.wikimedia.org/wikipedia/commons/thumb/0/04/Vincent-van-gogh-cafe-terrace-on-the-place-du-forum-arles-at-night-the.jpg/960px-Vincent-van-gogh-cafe-terrace-on-the-place-du-forum-arles-at-night-the.jpg",fav:11,favBy:["ana"],c:[{id:'z8',by:'ana',at:hr(45),text:"that yellow against the blue",likes:1}]},
  {id:'inside',by:'maya',d:4,kind:'youtube',size:'w',style:'embed',url:'https://www.youtube.com/watch?v=k1BneeJTDcU',eid:'k1BneeJTDcU',title:"Welcome to the Internet - Bo Burnham (from \"Inside\")",sub:"boburnham",fav:17,favBy:["jules", "theo"],c:[{id:'z9',by:'jules',at:hr(90),text:"lives in my head rent free",likes:4},{id:'z10',by:'theo',at:hr(89),text:"the whole special is a time capsule",likes:2}]},
  {id:'mayanote',fx:'taped',by:'maya',d:5,kind:'note',size:'s',style:'note',title:'',desc:"movies to watch this winter\n· fallen angels\n· columbus\n· perfect days (again)",fav:11,favBy:["leo"],c:[{id:'z11',by:'leo',at:hr(110),text:"fallen angels!! tell me when",likes:4}]},
  {id:'mbdtf',by:'theo',d:1,kind:'spotify',size:'w',style:'cover',url:'https://open.spotify.com/album/20r762YmB5HeofjMCiPMLv',stype:'album',eid:'20r762YmB5HeofjMCiPMLv',title:"My Beautiful Dark Twisted Fantasy",sub:"Kanye West",image:'https://image-cdn-fa.spotifycdn.com/image/ab67616d0000b273d9194aa18fa4c9362b47464f',fav:16,favBy:["leo", "jules"],c:[{id:'z12',by:'leo',at:hr(20),text:"runaway starting with that one piano note",likes:6},{id:'z13',by:'jules',at:hr(19),text:"power still goes crazy",likes:6}]},
  {id:'miseducation',by:'theo',d:4,kind:'spotify',size:'s',style:'cover',url:'https://open.spotify.com/album/1BZoqf8Zje5nGdwZhOjAtD',stype:'album',eid:'1BZoqf8Zje5nGdwZhOjAtD',title:"The Miseducation of Lauryn Hill",sub:"Ms. Lauryn Hill",image:'https://image-cdn-ak.spotifycdn.com/image/ab67616d0000b273e08b1250db5f75643f1508c9',fav:11,favBy:["ana"],c:[{id:'z14',by:'ana',at:hr(90),text:"ex-factor 😮‍💨"}]},
  {id:'humble',by:'theo',d:2,kind:'youtube',size:'w',style:'embed',url:'https://www.youtube.com/watch?v=tvTRZJ-4EyI',eid:'tvTRZJ-4EyI',title:"Kendrick Lamar - HUMBLE.",sub:"KendrickLamarVEVO",fav:16,favBy:["sam", "jules"],c:[{id:'z15',by:'sam',at:hr(45),text:"the last supper shot",likes:6},{id:'z16',by:'jules',at:hr(44),text:"this part",t:95}]},
  {id:'america',by:'theo',d:5,kind:'youtube',size:'w',style:'embed',url:'https://www.youtube.com/watch?v=VYOjWnS4cMY',eid:'VYOjWnS4cMY',title:"Childish Gambino - This Is America (Official Video)",sub:"ChildishGambinoVEVO",fav:16,favBy:["priya", "leo"],c:[{id:'z17',by:'priya',at:hr(110),text:"something is happening in the background of every single shot",likes:5},{id:'z18',by:'leo',at:hr(109),text:"the drop",t:140}]},
  {id:'parasite',fx:'mono',by:'theo',d:3,kind:'film',size:'w',style:'still',url:'https://letterboxd.com/film/parasite-2019/',title:"Parasite",year:'2019',sub:"Bong Joon Ho",desc:"All unemployed, Ki-taek's family takes peculiar interest in the wealthy and glamorous Parks for their livelihood until they get entangled in an unexpected incident.",image:"https://a.ltrbxd.com/resized/sm/upload/oi/ha/78/z8/parasite-1200-1200-675-675-crop-000000.jpg?v=03b9da4410",fav:15,favBy:["maya", "ana"],c:[{id:'z19',by:'maya',at:hr(70),text:"the peach scene"},{id:'z20',by:'ana',at:hr(69),text:"the stairs. the whole movie is stairs",likes:6}]},
  {id:'rulers',fx:'cutout',by:'theo',d:6,kind:'youtube',size:'s',style:'embed',url:'https://www.youtube.com/watch?v=rStL7niR7gs',eid:'rStL7niR7gs',title:"The Rules for Rulers",sub:"CGP Grey",fav:13,favBy:["priya"],c:[{id:'z21',by:'priya',at:hr(130),text:"explains every government ever lol",likes:2}]},
  {id:'hunters',fx:'stamp',by:'theo',d:2,kind:'image',size:'w',style:'print',title:"Hunters in the Snow, 1565",img:"https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d8/Pieter_Bruegel_the_Elder_-_Hunters_in_the_Snow_%28Winter%29_-_Google_Art_Project.jpg/960px-Pieter_Bruegel_the_Elder_-_Hunters_in_the_Snow_%28Winter%29_-_Google_Art_Project.jpg",fav:11,favBy:["leo"],c:[{id:'z22',by:'leo',at:hr(45),text:"the tiny skaters in the back",likes:6}]},
  {id:'algo',by:'theo',d:0,kind:'substack',size:'w',style:'post',url:"https://www.honest-broker.com/p/the-algorithm-problem-is-much-worse",cat:"The Honest Broker",sub:"Ted Gioia",title:"The Algorithm Problem Is Much Worse Than You Think",desc:"Something happened ten years ago, and we are still paying the price",date:"2026-12-09T19:45:19.826Z",likes:1666,logo:"https://substackcdn.com/image/fetch/$s_!Vsem!,f_auto,q_auto:good,fl_progressive:steep/https%3A%2F%2Fbucketeer-e05bbc84-baa3-437e-9518-adb32be77984.s3.amazonaws.com%2Fpublic%2Fimages%2F4b9b1c6d-1d25-4039-8b7e-dd5f2858bdee_600x600.png",image:"https://substackcdn.com/image/fetch/$s_!RyU-!,f_auto,q_auto:good,fl_progressive:steep/https%3A%2F%2Fsubstack-post-media.s3.amazonaws.com%2Fpublic%2Fimages%2Fa14ccaff-8374-4f9a-8c27-44306073b523_3840x2810.jpeg",fav:13,favBy:["priya"],c:[{id:'z23',by:'priya',at:hr(2),text:"depressing but right",likes:2},{id:'z24',by:'you',at:hr(1),text:"sending this to everyone",likes:2}]},
  {id:'swimming',by:'jules',d:2,kind:'spotify',size:'t',style:'cover',url:'https://open.spotify.com/album/5wtE5aLX5r7jOosmPhJhhk',stype:'album',eid:'5wtE5aLX5r7jOosmPhJhhk',title:"Swimming",sub:"Mac Miller",image:'https://image-cdn-fa.spotifycdn.com/image/ab67616d0000b273175c577a61aa13d4fb4b6534',fav:16,favBy:["theo", "maya"],c:[{id:'z25',by:'theo',at:hr(45),text:"self care into wings is perfect",likes:5},{id:'z26',by:'maya',at:hr(44),text:"so it goes 🕊️"}]},
  {id:'flowerboy',fx:'sticker',by:'jules',d:5,kind:'spotify',size:'s',style:'cover',url:'https://open.spotify.com/album/2nkto6YNI4rUYTLqEwWJ3o',stype:'album',eid:'2nkto6YNI4rUYTLqEwWJ3o',title:"Flower Boy",sub:"Tyler, The Creator",image:'https://image-cdn-fa.spotifycdn.com/image/ab67616d0000b2738940ac99f49e44f59e6f7fb3',fav:11,favBy:["sam"],c:[{id:'z27',by:'sam',at:hr(110),text:"see you again 🌻"}]},
  {id:'paak',by:'jules',d:3,kind:'youtube',size:'l',style:'feed',url:'https://www.youtube.com/watch?v=ferZnZ0_rSM',eid:'ferZnZ0_rSM',title:"Anderson .Paak & The Free Nationals: NPR Music Tiny Desk Concert",sub:"NPR Music",fav:15,favBy:["leo", "theo"],c:[{id:'z28',by:'leo',at:hr(70),text:"drumming and singing at the same time is unfair",likes:1},{id:'z29',by:'theo',at:hr(69),text:"here 😭",t:610},{id:'z30',by:'you',at:hr(68),text:"the horns",t:980}]},
  {id:'kon',by:'jules',d:4,kind:'youtube',size:'w',style:'embed',url:'https://www.youtube.com/watch?v=oz49vQwSoTE',eid:'oz49vQwSoTE',title:"Satoshi Kon - Editing Space & Time",sub:"Every Frame a Painting",fav:12,favBy:["maya"],c:[{id:'z31',by:'maya',at:hr(90),text:"perfect blue next"}]},
  {id:'eternal',fx:'vintage',by:'jules',d:1,kind:'film',size:'w',style:'still',url:'https://letterboxd.com/film/eternal-sunshine-of-the-spotless-mind/',title:"Eternal Sunshine of the Spotless Mind",year:'2004',sub:"Michel Gondry",desc:"Joel Barish, heartbroken that his girlfriend underwent a procedure to erase him from her memory, decides to do the same.",image:"https://a.ltrbxd.com/resized/sm/upload/2w/va/23/lr/esotsm-1200-1200-675-675-crop-000000.jpg?v=11483523ca",fav:15,favBy:["ana", "maya"],c:[{id:'z32',by:'ana',at:hr(20),text:"meet me in montauk"},{id:'z33',by:'maya',at:hr(19),text:"the house falling apart on the beach",likes:7}]},
  {id:'whiplash',fx:'riso',by:'jules',d:6,kind:'film',size:'s',style:'still',url:'https://letterboxd.com/film/whiplash-2014/',title:"Whiplash",year:'2014',sub:"Damien Chazelle",desc:"Under the direction of a ruthless instructor, a talented young drummer begins to pursue perfection at any cost, even his humanity.",image:"https://a.ltrbxd.com/resized/sm/upload/sk/f3/f1/b2/whiplash-1200-1200-675-675-crop-000000.jpg?v=771f1a019d",fav:11,favBy:["sam"],c:[{id:'z34',by:'sam',at:hr(130),text:"not quite my tempo"}]},
  {id:'feelgood',by:'jules',d:2,kind:'youtube',size:'w',style:'embed',url:'https://www.youtube.com/watch?v=HyHNuVaZJ-k',eid:'HyHNuVaZJ-k',title:"Gorillaz - Feel Good Inc. (Official Video)",sub:"Gorillaz",fav:12,favBy:["theo"],c:[{id:'z35',by:'theo',at:hr(45),text:"the windmill island",likes:5}]},
  {id:'nfr',by:'ana',d:1,kind:'spotify',size:'s',style:'cover',url:'https://open.spotify.com/album/5XpEKORZ4y6OrCZSKsi46A',stype:'album',eid:'5XpEKORZ4y6OrCZSKsi46A',title:"Norman Fucking Rockwell!",sub:"Lana Del Rey",image:'https://image-cdn-ak.spotifycdn.com/image/ab67616d0000b273879e9318cb9f4e05ee552ac9',fav:12,favBy:["maya"],c:[{id:'z36',by:'maya',at:hr(20),text:"venice bitch is 9 minutes and i’d take 20",likes:7}]},
  {id:'punisher',by:'ana',d:4,kind:'spotify',size:'w',style:'cover',url:'https://open.spotify.com/album/6Pp6qGEywDdofgFC1oFbSH',stype:'album',eid:'6Pp6qGEywDdofgFC1oFbSH',title:"Punisher",sub:"Phoebe Bridgers",image:'https://image-cdn-fa.spotifycdn.com/image/ab67616d0000b273a91b75c9ef65ed8d760ff600',fav:18,favBy:["priya", "jules"],c:[{id:'z37',by:'priya',at:hr(90),text:"the screaming at the end of i know the end",likes:5},{id:'z38',by:'jules',at:hr(89),text:"garden song 🌱"}]},
  {id:'cmbyn',by:'ana',d:2,kind:'film',size:'w',style:'still',url:'https://letterboxd.com/film/call-me-by-your-name/',title:"Call Me by Your Name",year:'2017',sub:"Luca Guadagnino",desc:"In the summer of 1983, a 17-year-old Elio spends his days in his family's villa in Italy.",image:"https://a.ltrbxd.com/resized/sm/upload/3j/zm/4w/p5/call-me-by-your-name-1200-1200-675-675-crop-000000.jpg?v=d5bd5cddc0",fav:15,favBy:["maya", "leo"],c:[{id:'z39',by:'maya',at:hr(45),text:"the fireplace ending",likes:5},{id:'z40',by:'leo',at:hr(44),text:"mystery of love"}]},
  {id:'sunrise',fx:'grain',by:'ana',d:5,kind:'film',size:'s',style:'still',url:'https://letterboxd.com/film/before-sunrise/',title:"Before Sunrise",year:'1995',sub:"Richard Linklater",desc:"An unexpected meeting on a train leads two travelers to spend an evening wandering through Vienna.",image:"https://a.ltrbxd.com/resized/sm/upload/jr/x9/lb/om/before-sunrise-1200-1200-675-675-crop-000000.jpg?v=7d4eb3b9e1",fav:11,favBy:["sam"],c:[{id:'z41',by:'sam',at:hr(110),text:"the listening booth scene",likes:1}]},
  {id:'rainyday',fx:'torn',by:'ana',d:1,kind:'image',size:'w',style:'photo',title:"Paris Street; Rainy Day, 1877",img:"https://thumb.wikimedia.org/wikipedia/commons/thumb/1/17/Gustave_Caillebotte_-_Paris_Street%3B_Rainy_Day_-_Google_Art_Project.jpg/960px-Gustave_Caillebotte_-_Paris_Street%3B_Rainy_Day_-_Google_Art_Project.jpg",fav:12,favBy:["theo"],c:[{id:'z42',by:'theo',at:hr(20),text:"the umbrellas"}]},
  {id:'parasol',fx:'polaroid',by:'ana',d:3,kind:'image',size:'t',style:'photo',title:"Woman with a Parasol, 1875",img:"https://upload.wikimedia.org/wikipedia/commons/thumb/1/1b/Claude_Monet_-_Woman_with_a_Parasol_-_Madame_Monet_and_Her_Son_-_Google_Art_Project.jpg/960px-Claude_Monet_-_Woman_with_a_Parasol_-_Madame_Monet_and_Her_Son_-_Google_Art_Project.jpg",fav:13,favBy:["priya"],c:[{id:'z43',by:'priya',at:hr(70),text:"you can feel the wind",likes:7}]},
  {id:'music',by:'ana',d:3,kind:'substack',size:'w',style:'post',url:"https://www.henrikkarlsson.xyz/p/music",cat:"Escaping Flatland",sub:"Henrik Karlsson",title:"How is music possible",desc:"",date:"2026-10-15T06:57:52.680Z",likes:464,logo:"https://substackcdn.com/image/fetch/$s_!hLMr!,f_auto,q_auto:good,fl_progressive:steep/https%3A%2F%2Fsubstack-post-media.s3.amazonaws.com%2Fpublic%2Fimages%2F6f97c0c5-76bf-4baa-bded-bd9b637631c8_800x800.png",image:"https://substackcdn.com/image/fetch/$s_!jv_m!,f_auto,q_auto:good,fl_progressive:steep/https%3A%2F%2Fsubstack-post-media.s3.amazonaws.com%2Fpublic%2Fimages%2Ffefd7c8e-1e7a-4602-97b3-3565e99383c9_1920x1551.png",fav:11,favBy:["sam"],c:[{id:'z44',by:'sam',at:hr(70),text:"read this with headphones in",likes:7}]},
  {id:'ram',by:'sam',d:2,kind:'spotify',size:'t',style:'cover',url:'https://open.spotify.com/album/4m2880jivSbbyEGAKfITCa',stype:'album',eid:'4m2880jivSbbyEGAKfITCa',title:"Random Access Memories",sub:"Daft Punk",image:'https://image-cdn-fa.spotifycdn.com/image/ab67616d0000b2739b9b36b0e22870b9f542d937',fav:16,favBy:["jules", "leo"],c:[{id:'z45',by:'jules',at:hr(45),text:"touch is eight minutes of feelings",likes:4},{id:'z46',by:'leo',at:hr(44),text:"giorgio by moroder"}]},
  {id:'discovery',fx:'cutout',by:'sam',d:5,kind:'spotify',size:'s',style:'cover',url:'https://open.spotify.com/album/2noRn2Aes5aoNVsU6iWThc',stype:'album',eid:'2noRn2Aes5aoNVsU6iWThc',title:"Discovery",sub:"Daft Punk",image:'https://image-cdn-fa.spotifycdn.com/image/ab67616d0000b2731e81bff9807a9e629fce5ade',fav:12,favBy:["maya"],c:[{id:'z47',by:'maya',at:hr(110),text:"digital love!!"}]},
  {id:'tlikt',by:'sam',d:1,kind:'youtube',size:'w',style:'embed',url:'https://www.youtube.com/watch?v=sBzrzS1Ag_g',eid:'sBzrzS1Ag_g',title:"Tame Impala - The Less I Know The Better (Official Video)",sub:"tameimpalaVEVO",fav:15,favBy:["ana", "theo"],c:[{id:'z48',by:'ana',at:hr(20),text:"the basketball team in this video",likes:4},{id:'z49',by:'theo',at:hr(19),text:"👀",t:120}]},
  {id:'primitive',by:'sam',d:4,kind:'youtube',size:'w',style:'embed',url:'https://www.youtube.com/watch?v=P73REgj-3UE',eid:'P73REgj-3UE',title:"Primitive Technology: Tiled Roof Hut",sub:"Primitive Technology",fav:13,favBy:["priya"],c:[{id:'z50',by:'priya',at:hr(90),text:"no talking, just building. so calming",likes:3}]},
  {id:'interstellar',by:'sam',d:3,kind:'film',size:'w',style:'still',url:'https://letterboxd.com/film/interstellar/',title:"Interstellar",year:'2014',sub:"Christopher Nolan",desc:"The adventures of a group of explorers who make use of a newly discovered wormhole to surpass the limitations on human space travel and conquer the vast distances involved in an interstellar voyage.",image:"https://a.ltrbxd.com/resized/sm/upload/r4/0u/oq/0i/interstellar-1200-1200-675-675-crop-000000.jpg?v=fc649141b5",fav:15,favBy:["theo", "leo"],c:[{id:'z51',by:'theo',at:hr(70),text:"the docking scene"},{id:'z52',by:'leo',at:hr(69),text:"no time for caution",likes:3}]},
  {id:'columbus',fx:'mono',by:'sam',d:6,kind:'film',size:'s',style:'still',url:'https://letterboxd.com/film/columbus-2017/',title:"Columbus",year:'2017',sub:"Kogonada",desc:"When a renowned architecture scholar falls suddenly ill during a speaking tour, his son Jin finds himself stranded in Columbus, Indiana - a small Midwestern city celebrated for its many significant modernist buildings.",image:"https://a.ltrbxd.com/resized/sm/upload/gz/5y/bf/ns/columbus-1200-1200-675-675-crop-000000.jpg?v=e058bb485c",fav:12,favBy:["maya"],c:[{id:'z53',by:'maya',at:hr(130),text:"every frame is architecture",likes:1}]},
  {id:'loneliness',fx:'riso',by:'sam',d:2,kind:'youtube',size:'s',style:'embed',url:'https://www.youtube.com/watch?v=n3Xv_g3g-mA',eid:'n3Xv_g3g-mA',title:"Loneliness",sub:"Kurzgesagt – In a Nutshell",fav:11,favBy:["ana"],c:[{id:'z54',by:'ana',at:hr(45),text:"needed this tonight",likes:6}]},
  {id:'questions',by:'sam',d:5,kind:'substack',size:'w',style:'post',url:"https://www.henrikkarlsson.xyz/p/four-useful-questions",cat:"Escaping Flatland",sub:"Henrik Karlsson",title:"Four useful questions",desc:"",date:"2026-11-03T09:27:23.074Z",likes:533,logo:"https://substackcdn.com/image/fetch/$s_!hLMr!,f_auto,q_auto:good,fl_progressive:steep/https%3A%2F%2Fsubstack-post-media.s3.amazonaws.com%2Fpublic%2Fimages%2F6f97c0c5-76bf-4baa-bded-bd9b637631c8_800x800.png",image:"https://substackcdn.com/image/fetch/$s_!mdLE!,f_auto,q_auto:good,fl_progressive:steep/https%3A%2F%2Fsubstack-post-media.s3.amazonaws.com%2Fpublic%2Fimages%2F07cd6555-c016-488a-bba6-5abd3ff5f35c_1200x812.jpeg",fav:13,favBy:["priya"],c:[{id:'z55',by:'priya',at:hr(110),text:"saving this"}]},
  {id:'freudian',by:'priya',d:1,kind:'spotify',size:'s',style:'cover',url:'https://open.spotify.com/album/3xybjP7r2VsWzwvDQipdM0',stype:'album',eid:'3xybjP7r2VsWzwvDQipdM0',title:"Freudian",sub:"Daniel Caesar",image:'https://image-cdn-fa.spotifycdn.com/image/ab67616d0000b2733138f891f3075c9c5d944037',fav:11,favBy:["ana"],c:[{id:'z56',by:'ana',at:hr(20),text:"get you on a late night drive",likes:5}]},
  {id:'ladybird',by:'priya',d:2,kind:'film',size:'w',style:'still',url:'https://letterboxd.com/film/lady-bird/',title:"Lady Bird",year:'2017',sub:"Greta Gerwig",desc:"Lady Bird McPherson, a strong willed, deeply opinionated, artistic 17 year old comes of age in Sacramento.",image:"https://a.ltrbxd.com/resized/sm/upload/om/94/t6/xo/lady-bird-1200-1200-675-675-crop-000000.jpg?v=f6b5549332",fav:15,favBy:["maya", "ana"],c:[{id:'z57',by:'maya',at:hr(45),text:"the car scene with her mom",likes:2},{id:'z58',by:'ana',at:hr(44),text:"sacramento 🥲"}]},
  {id:'worst',by:'priya',d:4,kind:'film',size:'w',style:'still',url:'https://letterboxd.com/film/the-worst-person-in-the-world/',title:"The Worst Person in the World",year:'2021',sub:"Joachim Trier",desc:"The chronicles of four years in the life of Julie, a young woman who navigates the troubled waters of her love life and struggles to find her career path, leading her to take a realistic look at who she really is.",image:"https://a.ltrbxd.com/resized/sm/upload/v8/ve/2g/xd/worst-person-in-world-1200-1200-675-675-crop-000000.jpg?v=d52bc99987",fav:13,favBy:["jules"],c:[{id:'z59',by:'jules',at:hr(90),text:"the scene where time stops",likes:2}]},
  {id:'red',by:'priya',d:3,kind:'youtube',size:'w',style:'embed',url:'https://www.youtube.com/watch?v=evQsOFQju08',eid:'evQsOFQju08',title:"Is Your Red The Same as My Red?",sub:"Vsauce",fav:15,favBy:["sam", "theo"],c:[{id:'z60',by:'sam',at:hr(70),text:"michael’s voice at 2am",likes:5},{id:'z61',by:'theo',at:hr(69),text:"ok this",t:520}]},
  {id:'vectors',fx:'riso',by:'priya',d:5,kind:'youtube',size:'s',style:'embed',url:'https://www.youtube.com/watch?v=fNk_zzaMoSs',eid:'fNk_zzaMoSs',title:"Vectors | Chapter 1, Essence of linear algebra",sub:"3Blue1Brown",fav:12,favBy:["theo"],c:[{id:'z62',by:'theo',at:hr(110),text:"linear algebra finally clicked",likes:3}]},
  {id:'sunflowers',fx:'pinned',by:'priya',d:3,kind:'image',size:'s',style:'print',title:"Sunflowers, 1889",img:"https://upload.wikimedia.org/wikipedia/commons/thumb/9/9d/Vincent_van_Gogh_-_Sunflowers_-_VGM_F458.jpg/960px-Vincent_van_Gogh_-_Sunflowers_-_VGM_F458.jpg",fav:11,favBy:["leo"],c:[{id:'z63',by:'leo',at:hr(70),text:"saw this in amsterdam",likes:4}]},
  {id:'secrets',by:'priya',d:1,kind:'substack',size:'w',style:'post',url:"https://www.experimental-history.com/p/life-has-seven-secrets-but-i-can",cat:"Experimental History",sub:"Adam Mastroianni",title:"Life has seven secrets but I can only remember one at a time",desc:"OR: putting the me in lobotomy",date:"2026-12-08T16:30:26.910Z",likes:624,logo:"https://substackcdn.com/image/fetch/$s_!VtWA!,f_auto,q_auto:good,fl_progressive:steep/https%3A%2F%2Fbucketeer-e05bbc84-baa3-437e-9518-adb32be77984.s3.amazonaws.com%2Fpublic%2Fimages%2Fe1a1b3b4-5f35-4876-a0d5-449398201e1f_1171x1171.png",image:"https://substackcdn.com/image/fetch/$s_!_NKP!,f_auto,q_auto:good,fl_progressive:steep/https%3A%2F%2Fsubstack-post-media.s3.amazonaws.com%2Fpublic%2Fimages%2Fc899bc4a-6a02-482e-a966-59fc276ba5d4_1795x1205.jpeg",fav:12,favBy:["maya"],c:[{id:'z64',by:'maya',at:hr(20),text:"“putting the me in lobotomy” lmao",likes:4},{id:'z65',by:'you',at:hr(19),text:"reading this tonight",likes:4}]},
  {id:'metaphors',by:'priya',d:6,kind:'substack',size:'s',style:'post',url:"https://www.astralcodexten.com/p/questionable-metaphors",cat:"Astral Codex Ten",sub:"Scott Alexander",title:"Questionable Metaphors",desc:"",date:"2026-12-11T23:16:06.469Z",likes:233,logo:"https://substackcdn.com/image/fetch/$s_!bGN2!,f_auto,q_auto:good,fl_progressive:steep/https%3A%2F%2Fbucketeer-e05bbc84-baa3-437e-9518-adb32be77984.s3.amazonaws.com%2Fpublic%2Fimages%2F430241cb-ade5-4316-b1c9-6e3fe6e63e5e_256x256.png",image:"https://substack-post-media.s3.amazonaws.com/public/images/519a25ac-0f2d-4fac-baff-94353da5042a_998x548.png",fav:12,favBy:["theo"],c:[{id:'z66',by:'theo',at:hr(130),text:"the comments are a second post",likes:4}]},
  {id:'okc',by:'leo',d:1,kind:'spotify',size:'t',style:'cover',url:'https://open.spotify.com/album/6dVIqQ8qmQ5GBnJ9shOYGE',stype:'album',eid:'6dVIqQ8qmQ5GBnJ9shOYGE',title:"OK Computer",sub:"Radiohead",image:'https://image-cdn-fa.spotifycdn.com/image/ab67616d0000b273c8b444df094279e70d0ed856',fav:15,favBy:["theo", "sam"],c:[{id:'z67',by:'theo',at:hr(20),text:"paranoid android is six minutes of chaos",likes:7},{id:'z68',by:'sam',at:hr(19),text:"let down >"}]},
  {id:'rumours',by:'leo',d:3,kind:'spotify',size:'s',style:'cover',url:'https://open.spotify.com/album/1bt6q2SruMsBtcerNVtpZB',stype:'album',eid:'1bt6q2SruMsBtcerNVtpZB',title:"Rumours",sub:"Fleetwood Mac",image:'https://image-cdn-ak.spotifycdn.com/image/ab67616d0000b27357df7ce0eac715cf70e519a7',fav:16,favBy:["ana", "jules"],c:[{id:'z69',by:'ana',at:hr(70),text:"dreams on a sunday morning",likes:2},{id:'z70',by:'jules',at:hr(69),text:"the chain bassline"}]},
  {id:'dsotm',fx:'cutout',by:'leo',d:5,kind:'spotify',size:'s',style:'cover',url:'https://open.spotify.com/album/4LH4d3cOWNNsVw41Gqt2kv',stype:'album',eid:'4LH4d3cOWNNsVw41Gqt2kv',title:"The Dark Side of the Moon",sub:"Pink Floyd",image:'https://image-cdn-fa.spotifycdn.com/image/ab67616d0000b273db216ca805faf5fe35df4ee6',fav:13,favBy:["priya"],c:[{id:'z71',by:'priya',at:hr(110),text:"the great gig in the sky",likes:3}]},
  {id:'karma',by:'leo',d:4,kind:'youtube',size:'w',style:'embed',url:'https://www.youtube.com/watch?v=1uYWYWPc9HU',eid:'1uYWYWPc9HU',title:"Radiohead - Karma Police",sub:"Radiohead",fav:12,favBy:["maya"],c:[{id:'z72',by:'maya',at:hr(90),text:"the car following him the whole video",likes:3}]},
  {id:'okgo',by:'leo',d:6,kind:'youtube',size:'w',style:'embed',url:'https://www.youtube.com/watch?v=dTAAsCNK7RA',eid:'dTAAsCNK7RA',title:"OK Go - Here It Goes Again (Official Music Video)",sub:"OKGoVEVO",fav:16,favBy:["sam", "jules"],c:[{id:'z73',by:'sam',at:hr(130),text:"the treadmills!!"},{id:'z74',by:'jules',at:hr(129),text:"wait for it",t:150}]},
  {id:'br2049',by:'leo',d:2,kind:'film',size:'w',style:'still',url:'https://letterboxd.com/film/blade-runner-2049/',title:"Blade Runner 2049",year:'2017',sub:"Denis Villeneuve",desc:"Thirty years after the events of the first film, a new blade runner, LAPD Officer K, unearths a long-buried secret that has the potential to plunge what's left of society into chaos.",image:"https://a.ltrbxd.com/resized/sm/upload/aj/h8/ku/9n/blade-runner-2049-1200-1200-675-675-crop-000000.jpg?v=5263a1d801",fav:15,favBy:["theo", "sam"],c:[{id:'z75',by:'theo',at:hr(45),text:"deakins does not miss",likes:1},{id:'z76',by:'sam',at:hr(44),text:"the orange vegas scenes",likes:1}]},
  {id:'fallen',fx:'vintage',by:'leo',d:5,kind:'film',size:'s',style:'still',url:'https://letterboxd.com/film/fallen-angels/',title:"Fallen Angels",year:'1995',sub:"Wong Kar-Wai",desc:"An assassin goes through obstacles as he attempts to escape his violent lifestyle despite the opposition of his partner, who is secretly attracted to him.",image:"https://a.ltrbxd.com/resized/sm/upload/mr/p7/cy/5h/fallen-angels-1200-1200-675-675-crop-000000.jpg?v=b79bc8eb91",fav:12,favBy:["maya"],c:[{id:'z77',by:'maya',at:hr(110),text:"the motorcycle tunnel ending",likes:3}]},
  {id:'shower',fx:'stamp',by:'leo',d:3,kind:'image',size:'t',style:'print',title:"Sudden Shower over Shin-Ōhashi, 1857",img:"https://thumb.wikimedia.org/wikipedia/commons/thumb/7/72/Hiroshige%2C_Sudden_shower_over_Shin-%C5%8Chashi_bridge_and_Atake%2C_1857.jpg/960px-Hiroshige%2C_Sudden_shower_over_Shin-%C5%8Chashi_bridge_and_Atake%2C_1857.jpg",fav:11,favBy:["ana"],c:[{id:'z78',by:'ana',at:hr(70),text:"van gogh painted his own copy of this",likes:2}]},
  {id:'seurat',fx:'torn',by:'leo',d:4,kind:'image',size:'w',style:'photo',title:"A Sunday on La Grande Jatte, 1884",img:"https://upload.wikimedia.org/wikipedia/commons/thumb/b/b7/Georges_Seurat_-_A_Sunday_on_La_Grande_Jatte_--_1884_-_Google_Art_Project.jpg/960px-Georges_Seurat_-_A_Sunday_on_La_Grande_Jatte_--_1884_-_Google_Art_Project.jpg",fav:13,favBy:["priya"],c:[{id:'z79',by:'priya',at:hr(90),text:"all dots. every single one",likes:6}]},
  // books: details and covers from Open Library
  {id:'remains',by:'you',d:4,kind:'book',size:'t',style:'shelf',url:'https://openlibrary.org/works/OL59048W',title:'The Remains of the Day',sub:'Kazuo Ishiguro',year:'1989',pages:'253',img:'https://covers.openlibrary.org/b/id/95742-L.jpg',status:'read',rating:5,bg:'cream',c:[],hl:[]},
  {id:'normalpeople',by:'maya',d:0,kind:'book',size:'t',style:'cover',url:'https://openlibrary.org/works/OL20150260W',title:'Normal People',sub:'Sally Rooney',year:'2018',pages:'304',img:'https://covers.openlibrary.org/b/id/8794265-L.jpg',status:'reading',progress:63,fx:'taped',bg:'blush',c:[],hl:[]},
  {id:'overstory',by:'theo',d:1,kind:'book',size:'t',style:'shelf',url:'https://openlibrary.org/works/OL19074847W',title:'The Overstory',sub:'Richard Powers',year:'2018',pages:'531',img:'https://covers.openlibrary.org/b/id/8758252-L.jpg',status:'reading',progress:41,c:[],hl:[]},
  {id:'sweetgrass',by:'jules',d:2,kind:'book',size:'t',style:'cover',url:'https://openlibrary.org/works/OL16819897W',title:'Braiding Sweetgrass',sub:'Robin Wall Kimmerer',year:'2013',pages:'409',img:'https://covers.openlibrary.org/b/id/7281575-L.jpg',status:'read',rating:4.5,fx:'polaroid',bg:'sage',c:[],hl:[]},
  {id:'bluets',by:'ana',d:1,kind:'book',size:'s',style:'cover',url:'https://openlibrary.org/works/OL5814581W',title:'Bluets',sub:'Maggie Nelson',year:'2009',pages:'112',img:'https://covers.openlibrary.org/b/id/8457107-L.jpg',status:'read',rating:5,fx:'grain',bg:'kraft',c:[],hl:[]},
  {id:'hmart',by:'sam',d:3,kind:'book',size:'t',style:'shelf',url:'https://openlibrary.org/works/OL22448002W',title:'Crying in H Mart',sub:'Michelle Zauner',year:'2021',pages:'256',img:'https://covers.openlibrary.org/b/id/10462708-L.jpg',status:'read',rating:4,c:[],hl:[]},
  {id:'piranesi',by:'priya',d:0,kind:'book',size:'t',style:'cover',url:'https://openlibrary.org/works/OL20893680W',title:'Piranesi',sub:'Susanna Clarke',year:'2020',pages:'272',img:'https://covers.openlibrary.org/b/id/10226290-L.jpg',status:'read',rating:4.5,fx:'pinned',bg:'dots',c:[],hl:[]},
  {id:'klara',by:'leo',d:2,kind:'book',size:'t',style:'cover',url:'https://openlibrary.org/works/OL20883297W',title:'Klara and the Sun',sub:'Kazuo Ishiguro',year:'2021',pages:'330',img:'https://covers.openlibrary.org/b/id/10648686-L.jpg',status:'want',fx:'stamp',bg:'ink',c:[],hl:[]},
];
// Demo captions: the owner's line on why it's there, plus a few tags.
const CAPTIONS={
  remains:['Stevens, and the bit on the pier.',['rereads']],normalpeople:['Reading it on the train, slowly on purpose.'],
  overstory:['Halfway and I look at trees differently now.'],bluets:['Read it in one sitting, twice.'],
  hmart:['Called my mom after.',['family']],piranesi:['The house is beautiful and the house is kind.'],
  blonde:['Ivy at 2am, every time.',['night-drives']],star:['Watch the train windows.',['music-videos']],
  wanderer:['My wallpaper since freshman year.'],pastlives:['Called my mom after.',['crying']],
  doorknobs:['Sent this to the whole group chat.'],mood:['Every frame could be a poster.'],
  perfectdays:['Made me want to notice trees more.',['slow']],rainbows:['Reckoner is the one.'],fuji:['Want this as a print for my room.'],
  spirited:['Rewatch every winter break.',['ghibli']],kiss:['The gold looks unreal up close.'],lostin:['That last whisper lives in my head.'],her:['The whole color palette.'],
  tpab:['Front to back, no skips.',['no-skips']],parasite:['The stairs. That is the movie.'],nn:['Finally understood backprop.'],hunters:['Look at the tiny skaters.'],
  igor:['Best album cover of the decade.',['covers']],comedy:['Rewatch before every edit.'],whiplash:['Not quite my tempo.'],eternal:['Meet me in Montauk.'],
  orange:['Pink Matter on repeat.'],portrait:['Page 28.'],sunrise:['Want a train ride like this.'],parasol:['You can see the wind.'],
  aftersun:['The Under Pressure scene.',['crying']],egg:['Think about this one a lot.'],interstellar:['Studying soundtrack.'],discovery:['Digital Love on summer drives.'],
  ctrl:['Supermodel at full volume.',['summer']],jobs:['Rewatch before every deadline.'],ladybird:['Sacramento, but make it home.'],red:['Still not over this question.'],
  okc:['Let Down on the night bus.',['night-drives']],budapest:['Symmetry all the way down.'],br2049:['Watched it twice in one week.'],temeraire:['That sky.']
};
SEED.forEach(i=>{const c=CAPTIONS[i.id];if(c){i.note??=c[0];if(c[1])i.tags??=c[1]}});
// Demo looks: each friend stacks finishes and backgrounds in their own way.
const LOOKS={
  kiss:['polaroid taped grain','blush'],terrace:['arch','cream'],chungking:['vintage grain'],mayanote:['taped','butter'],lostin:['','blush'],
  hunters:['stamp mono','cream'],parasite:['mono grain'],rulers:['cutout'],mbdtf:['','ink'],
  eternal:['polaroid vintage grain','sage'],whiplash:['riso'],flowerboy:['sticker','butter'],swimming:['','sky'],
  pearl:['arch','kraft'],rainyday:['torn taped'],parasol:['polaroid pinned','cream'],sunrise:['grain'],cmbyn:['','kraft'],
  columbus:['mono','grid'],loneliness:['riso'],discovery:['cutout'],aftersun:['polaroid vintage','cream'],
  impression:['taped','dots'],walk:['pinned','lined'],sunflowers:['stamp pinned'],vectors:['riso grain'],
  shower:['stamp','ink'],seurat:['torn grain'],fallen:['vintage'],dsotm:['cutout','ink'],temeraire:['polaroid taped','cream']
};

const SEED_STICKIES=[
  {id:'n1',by:'you',anchor:'blonde',fx:.66,fy:.5,text:'play on the drive home',color:'yellow',font:'sans',size:'m',rot:-4},
  {id:'n2',by:'you',anchor:'star',fx:.9,fy:.78,text:'favorite music video ever made',color:'pink',font:'hand',size:'m',rot:5},
  {id:'n3',by:'you',anchor:'nihilism',fx:.88,fy:.6,text:'send to theo',color:'blue',font:'mono',size:'s',rot:-3},
  {id:'n4',by:'you',anchor:'perfectdays',fx:.6,fy:.36,text:'that last shot',color:'green',font:'serif',size:'s',rot:3},
  {id:'n5',by:'you',anchor:'pastlives',fx:.42,fy:.22,text:'rewatch in spring',color:'white',font:'sans',size:'s',rot:-2},
  {id:'f1',by:'maya',anchor:'spirited',fx:.84,fy:.44,text:'rewatch with ana',color:'pink',font:'hand',size:'s',rot:4},
  {id:'f2',by:'theo',anchor:'tpab',fx:.7,fy:.5,text:'vinyl someday',color:'blue',font:'sans',size:'s',rot:-5},
  {id:'f3',by:'sam',anchor:'aftersun',fx:.56,fy:.38,text:'bring tissues',color:'yellow',font:'serif',size:'s',rot:3},
  {id:'f4',by:'priya',anchor:'ctrl',fx:.66,fy:.28,text:'on repeat',color:'lilac',font:'mono',size:'s',rot:-3},
  {id:'f5',by:'leo',anchor:'okc',fx:.3,fy:.28,text:'play loud',color:'yellow',font:'sans',size:'s',rot:-4},
  {id:'f6',by:'ana',anchor:'parasol',fx:.68,fy:.7,text:'my favorite monet',color:'pink',font:'serif',size:'m',rot:3},
  {id:'f7',by:'jules',anchor:'paak',fx:.84,fy:.22,text:'watch the whole thing',color:'green',font:'hand',size:'m',rot:5},
  {id:'f8',by:'sam',anchor:'primitive',fx:.86,fy:.42,text:'for when i can’t sleep',color:'blue',font:'mono',size:'s',rot:-2},
  {id:'f9',by:'theo',anchor:'hunters',fx:.84,fy:.52,text:'christmas card idea',color:'white',font:'sans',size:'s',rot:4},
  {id:'f10',by:'maya',anchor:'melodrama',fx:.32,fy:.3,text:'for the walk home',color:'lilac',font:'sans',size:'s',rot:-3},
  {id:'f11',by:'priya',anchor:'sunflowers',fx:.66,fy:.55,text:'amsterdam trip!!',color:'orange',font:'hand',size:'s',rot:5}
];
const OLD_SEED=new Set(['sp1','yt1','ph1','ph2','ph3','ph4','ph5','ss1','lb1','sp2','yt2']);

const KEY='garden-v7',SEED_IDS=new Set(SEED.map(i=>i.id));
let S;
try{S=JSON.parse(localStorage.getItem(KEY))}catch{}
if(!S||!Array.isArray(S.items)){
  let old;for(const k of['garden-v6','garden-v5','garden-v4','garden-v3']){try{old=JSON.parse(localStorage.getItem(k))}catch{}if(old?.items)break}
  const mine=(old?.items||[]).filter(i=>!OLD_SEED.has(i.id)&&!SEED_IDS.has(i.id));
  const notes=(old?.stickies||[]).filter(n=>n.by=='you'&&!/^[knf]\d+$/.test(n.id));
  S={items:[...mine,...structuredClone(SEED)],stickies:[...notes,...structuredClone(SEED_STICKIES)],theme:old?.theme,edit:false};
}
S.theme=S.theme||structuredClone(PRESETS[0]);S.theme.grain??=.45;S.themes=S.themes||{};S.pfp=S.pfp!==false;
if(S.themes.home?.dots?.[0]?.h==38&&S.themes.home.dots[0].s==46)delete S.themes.home;
S.stickies=S.stickies||[];S.show=S.show||'all';
// One-time: give saved demo boards the sample finishes added later.
S.stickies=S.stickies.filter(x=>!x.art);delete S.stickerLib;delete S.stkrSeeded;
if(!S.capSeeded){S.items.forEach(i=>{const c=CAPTIONS[i.id];if(c&&!i.note){i.note=c[0];if(c[1]&&!(i.tags||[]).length)i.tags=c[1]}});S.capSeeded=true}
// One-time: new demo books, and the friends' demo looks.
if(!S.bookSeeded){const have=new Set(S.items.map(i=>i.id));SEED.filter(i=>i.kind=='book'&&!have.has(i.id)).forEach(i=>{const n=structuredClone(i),c=CAPTIONS[i.id];if(c){n.note=c[0];if(c[1])n.tags=c[1]}S.items.push(n)});S.bookSeeded=true}
if(!S.lookSeeded){S.items.forEach(i=>{const l=LOOKS[i.id];if(!l||(i.by||'you')=='you')return;if(l[0])i.fx=l[0];else delete i.fx;if(l[1])i.bg=l[1]});S.lookSeeded=true}
if(!S.fxSeeded){const f=new Map(SEED.filter(i=>i.fx).map(i=>[i.id,i.fx]));S.items.forEach(i=>{if(!i.fx&&f.has(i.id))i.fx=f.get(i.id)});S.fxSeeded=true}
{
  const mid=new Date();mid.setHours(0,0,0,0);
  let k0=0;
  S.items.forEach(i=>{
    i.c=i.c||[];i.hl=i.hl||[];i.by=i.by||'you';
    if(!i.at){
      if(i.d==null)i.at=Date.now();
      else if(i.d==0)i.at=Math.max(+mid+6e4,T-(25+k0++*17)*6e4);
      else i.at=+mid-i.d*864e5+(9+hash(i.id)%12)*36e5;
      delete i.d;
      const n=i.c.length;
      [...i.c,...i.hl].forEach((c,j)=>{c.by=c.by||'you';c.at=Math.min(T-(n-j+1)*9e4,Math.max(c.at||0,i.at+(j+1)*(i.at>+mid?3e5:36e5)))});
    }
  });
}
const playing=new Set();
let openId=null,tab='comments',replyTo=null,pendingPin=null,openBub=null,compose=null;
const ORDER=['you',...Object.keys(PEOPLE).filter(p=>p!='you')];
const V={who:'you',board:null,tab:null,all:false};
const ownerOf=it=>it.by||'you';
const FORDER=['spotify','youtube','substack','film','book','applemusic','soundcloud','vimeo','instagram','tiktok','x','image','note','link'];
const FLABEL={spotify:'Spotify',youtube:'YouTube',substack:'Substack',film:'Letterboxd',book:'Books',applemusic:'Apple Music',soundcloud:'SoundCloud',vimeo:'Vimeo',instagram:'Instagram',tiktok:'TikTok',x:'X',image:'Photos',note:'Notes',link:'Other'};
const FCOL={spotify:'#1ed760',youtube:'#ff0033',substack:'#ff6719',film:'#00e054',book:'#b5651d',applemusic:'#fa2d48',soundcloud:'#ff5500',vimeo:'#17a5e6',instagram:'#d62976',tiktok:'#111',x:'#111',image:'#8a7cff',note:'#e8c547',link:'#9a9a9a'};
S.filter=S.filter=='all'||FORDER.includes(S.filter)?S.filter:'all';
// The sample friends are demos: labeled as such everywhere a name shows, and
// added as friends to every real account (see cloud.js).
const DEMO=new Set(Object.keys(PEOPLE).filter(p=>p!='you'));
const demoTag=w=>DEMO.has(w)?'<span class="demotag">Demo</span>':'';
// Fresh demo pieces, stickies and boards for a signed-in account: the friends'
// seed, dated relative to now, with nothing attributed to the account's owner.
function demoState(){
  const mid=new Date();mid.setHours(0,0,0,0);const now=Date.now();let k=0;
  const items=structuredClone(SEED.filter(i=>i.by!='you')).map(i=>{
    const c=CAPTIONS[i.id],l=LOOKS[i.id];
    if(c){i.note=c[0];if(c[1])i.tags=c[1]}
    if(l){if(l[0])i.fx=l[0];else delete i.fx;if(l[1])i.bg=l[1]}
    i.at=i.d==0?now-(30+k++*23)*6e4:+mid-(i.d??1)*864e5+(9+hash(i.id)%12)*36e5;delete i.d;
    i.liked=false;i.c=(i.c||[]).filter(x=>x.by!='you');i.hl=(i.hl||[]).filter(x=>(x.by||'you')!='you');
    const n=i.c.length;i.c.forEach((x,j)=>{x.at=Math.min(now-(n-j+1)*9e4,i.at+(j+1)*(i.at>+mid?3e5:36e5))});
    return i;
  });
  return {items,stickies:structuredClone(SEED_STICKIES.filter(s=>s.by&&s.by!='you')),boards:structuredClone(SEED_BOARDS.filter(b=>b.by!='you')).map(b=>({...b,onProfile:true,private:false}))};
}
const possessive=w=>w=='you'?'Your clipboard':w=='home'?'Today’s clipboard':`${w}’s clipboard`;
const dayKey=t=>{const d=new Date(t);return d.getFullYear()+'-'+d.getMonth()+'-'+d.getDate()};
function dayLabel(t){
  const d=new Date(t),m=new Date();m.setHours(0,0,0,0);
  const diff=Math.round((m-new Date(d.getFullYear(),d.getMonth(),d.getDate()))/864e5);
  return diff<=0?'Today':diff==1?'Yesterday':d.toLocaleDateString('en-US',{weekday:'long',month:'short',day:'numeric'});
}
function save(){
  if(window.cloudOn){window.cloudPrefs?.();window.cloudSync?.();return true}
  try{localStorage.setItem(KEY,JSON.stringify(S));return true}
  catch{toast('Storage is full. Remove a few photos.');return false}
}
