// ---------- QUICK SETTINGS: starting points for every model ----------
// First string = the knobs in the order of the numbers. "ms" is TIME of a delay in milliseconds, "Hz" cuts of CAB are in hertz.
// LEVEL of amps and drives is never touched, so a click does not upset the balance of the presets.
const QK_HOLE="INPUT NORMAL BRIGHT BASS MIDDLE TREB PRES"; // INPUT 4 = jumpered, both volumes work
const QK={
"AMP:1":["BRIGHT GAIN BASS MIDDLE TREB","Studio clean|1 42 48 45 58","Jazz warm|0 40 55 60 28","Funk sparkle|1 48 38 42 70","Chorus clean|1 42 50 45 62","Arpeggios|1 38 44 42 66","Pedal platform|0 48 50 52 50"],
"AMP:2":["GAIN BASS TREB BIAS","Clean sparkle|28 42 65 50","Jazz warm|26 55 32 50","Country twang|42 35 75 50","Edge of breakup|52 42 55 50","Blues|62 42 54 55","Driven|82 30 58 60"],
"AMP:3":["INPUT NORMAL BRIGHT BASS MIDDLE TREB PRES","Full clean|4 24 26 42 48 55 42","Warm clean|4 32 16 48 52 42 30","Blues|4 42 45 38 55 55 45","Rock'n'roll|4 50 56 34 58 60 50","Big crunch|4 62 70 28 62 58 50","Pedal platform|4 25 30 42 52 50 42"],
"AMP:4":["INPUT INST MIC TONE","Warm clean|4 24 15 42","Edge of breakup|4 38 24 52","Blues|4 52 32 54","Roots rock|4 66 42 56","Raw and dirty|4 88 62 55"],
"AMP:5":["BRIGHT GAIN BASS MIDDLE TREB BIAS","Crystal clean|1 30 42 45 62 50","Jazz warm|0 30 55 55 30 50","Funk|1 40 35 38 72 50","Country|1 42 38 48 72 50","Loud and full|0 58 42 52 54 55","Pedal platform|0 38 45 55 50 50"],
"AMP:6":[QK_HOLE,"Firm clean|4 26 30 45 52 58 45","Arpeggios|4 20 36 40 46 66 55","Big open chords|4 42 48 42 55 60 50","Classic rock|4 56 62 40 60 60 52","Solo with fuzz|4 34 40 45 58 50 42"],
"AMP:7":["VOL1 VOL2 BASS MIDDLE TREB PRES","Clean|30 15 32 45 58 45","Crunch|55 40 25 52 62 48","Fusion lead|72 62 18 58 66 42","Singing lead|80 72 15 62 68 45","Thick rhythm|68 58 28 48 62 55"],
"AMP:8":["GAIN MASTER CUT","Chime clean|28 60 30","Edge of breakup|45 58 35","Indie crunch|60 55 38","Blues|55 62 50","Driven|82 58 45"],
"AMP:9":["GAIN MASTER BASS TREB CUT","Chime clean|28 60 40 62 30","Jangle|38 58 35 72 25","Edge of breakup|48 58 40 60 38","Indie crunch|60 55 40 60 42","Singing crunch|78 58 45 58 48","Ambient|34 58 42 58 40"],
"AMP:10":[QK_HOLE,"Cleaned up|4 24 28 42 55 52 40","Classic rock|4 52 66 38 62 60 50","Hard rock riffs|4 60 80 35 62 64 55","Blues lead|4 58 62 42 66 52 42","Cranked|4 78 92 30 66 60 50"],
"AMP:11":[QK_HOLE,"Warm clean|4 30 20 45 52 48 35","Edge of breakup|4 42 42 42 55 52 42","Blues rock|4 56 60 40 62 55 45","Classic crunch|4 66 74 36 62 58 48","Smooth lead|4 74 66 42 68 46 36"],
"AMP:12":["GAIN MASTER BASS MIDDLE TREB PRES","Edge of breakup|26 52 48 55 55 45","80s rhythm|58 50 48 58 60 55","Punk|68 52 45 65 62 58","Hard rock|74 50 50 62 58 52","Solo|82 50 48 72 55 48","Tight (boost in front)|48 50 42 58 62 58"],
"AMP:13":[QK_HOLE,"Cleaned up|4 24 26 44 55 52 40","Touch crunch|4 46 54 40 60 56 46","Classic rock|4 56 68 38 62 60 50","Blues lead|4 62 64 42 68 50 42","Cranked|4 80 92 32 66 58 48"],
"AMP:14":["GAIN MASTER BASS MIDDLE TREB PRES DEEP","Crunch|38 50 48 55 58 50 45","Hard rock|58 50 50 52 60 52 50","Singing solo|74 50 45 62 55 48 42","Smooth lead|68 50 48 66 46 40 45","Thick rhythm|62 50 55 45 60 55 58"],
"AMP:15":["GAIN MASTER BASS MIDDLE TREB PRES","Hard rock|45 50 48 55 55 48","Tight metal|58 50 42 48 60 55","Palm mutes|52 50 45 42 62 60","Solo|68 50 45 65 52 46","Modern scoop|60 50 55 34 62 58"],
"AMP:16":["GAIN MASTER BASS MIDDLE TREB PRES","Crunch|35 50 42 55 58 45","Heavy rock|55 50 45 48 60 48","Nu-metal|62 50 55 35 62 52","Tight metal|56 50 32 50 66 55","Wall of sound|68 50 50 45 58 45","Solo|66 50 38 64 55 42"],
"AMP:17":["GAIN MASTER BASS MIDDLE TREB PRES DEEP","Crunch|32 50 48 52 55 48 42","Modern rhythm|54 50 50 50 58 52 50","Tight metal|60 50 42 52 62 56 45","Djent|52 50 38 58 66 60 42","Solo|68 50 46 64 54 46 42"],
"AMP:18":["GAIN BASS MIDDLE TREB BIAS","Sparkle clean|28 42 45 62 50","Surf|36 40 42 72 50","Country|42 36 48 70 50","Blues|58 40 55 56 55","Jazz warm|28 52 55 32 50"],
"AMP:19":["GAIN MASTER BASS TREB CUT","Clean|25 55 48 55 40","Edge of breakup|42 55 46 55 42","Blues rock|58 52 45 55 46","Rock rhythm|68 50 45 60 42","Solo|82 50 45 52 50"],
"AMP:20":["GAIN MASTER BASS TREB CUT","Chime clean|28 60 42 60 32","Worship clean|36 58 44 56 38","Edge of breakup|48 58 42 58 38","Indie crunch|62 55 42 58 42","Driven|80 55 42 54 48"],
"AMP:21":["GAIN BASS TREB BIAS","Sweet clean|28 45 55 50","Jazz warm|26 55 32 50","Country|42 38 70 50","Edge of breakup|52 42 54 50","Blues|68 40 54 58"],
"AMP:22":[QK_HOLE,"Warm clean|4 28 22 45 52 50 36","Edge of breakup|4 42 42 42 56 52 42","Creamy crunch|4 60 58 42 64 52 42","Blues solo|4 72 68 42 70 48 38","Classic rock|4 62 72 38 62 60 50"],
"AMP:23":["GAIN MASTER BASS TREB CUT","Chime clean|28 60 42 58 32","Worship clean|38 58 44 56 38","Edge of breakup|48 58 42 56 38","Rock rhythm|64 55 42 58 42","Driven|82 55 42 54 48"],
"AMP:24":["GAIN MASTER BASS MIDDLE TREB PRES DEEP","Crunch|35 50 48 55 58 50 45","Rock rhythm|52 50 50 52 60 52 50","Modern metal|66 50 48 40 62 58 52","Punk|56 50 45 60 64 58 45","Solo|74 50 48 66 54 46 45"],
"AMP:25":["GAIN MASTER BASS MIDDLE TREB PRES DEEP","Heavy rock|48 50 45 52 55 48 45","Tight metal|54 50 35 50 62 56 38","Drop tuning|52 50 32 54 64 58 35","Wall of sound|64 50 52 44 56 48 52","Solo|62 50 42 64 52 44 42"],
"AMP:26":["GAIN MASTER BASS MIDDLE TREB PRES DEEP","Low gain|30 50 48 52 55 48 45","Rhythm|50 50 48 50 58 52 48","Tight|54 50 38 52 62 56 40","Solo|68 50 46 64 54 46 45"],
"AMP:27":["DRIVE GAIN BASS MIDDLE TREB MASTER PRES","Clean|18 35 45 50 55 50 45","Crunch|42 50 45 54 56 50 48","Rhythm|58 58 46 50 58 50 52","Solo|72 66 44 64 54 50 46"],
"AMP:28":["GAIN BASS MIDDLE TREB PRES","Clean|28 48 48 54 46","Warm|30 55 54 36 34","Crunch|52 45 54 56 48","Driven|72 42 58 56 48"],
"AMP:nam":["GAIN BASS MIDDLE TREB","As captured|50 50 50 50","Less gain|32 50 50 52","More gain|68 48 52 50","Tighter lows|52 36 52 56","More mids (solo)|56 46 66 50","Darker|50 54 52 36"],
"BST:1":["VOLUME BOOST","Light lift|35 0","Solo lift|55 0","Push the amp|65 1","Everything|95 1"],
"BST:2":["GAIN BASS TREBLE","Clean boost|12 50 50","Fatten|22 64 48","Brighten|18 45 66","Push the amp|45 48 54","Solo|58 54 56"],
"BST:3":["GAIN BASS TREBLE","Always on|22 50 50","Bluesy|42 50 50","Crunch|60 46 55","Thick solo|76 56 48","Bright rhythm|48 42 66"],
"BST:4":["TONE DRIVE","Tighten high gain|58 6","Mid boost|50 22","Blues|50 48","Rock rhythm|54 62","Singing solo|45 78"],
"BST:5":["TONE GAIN","Edge of breakup|50 18","Blues|48 40","Classic rock|55 58","Solo|45 74","Near fuzz|40 95"],
"BST:6":["TONE DRIVE","Always on|50 18","Pop-rock rhythm|54 36","Indie|60 48","Blues|44 52","Full drive|48 80"],
"BST:7":["TONE DRIVE","Tighten high gain|55 12","Blues|50 38","Rock rhythm|54 58","Thick solo|45 76","Maximum|50 95"],
"BST:8":["TONE DRIVE MID","Classic scoop|50 60 5","Power chords|46 55 18","Singing solo|42 84 42","Cuts through a band|55 65 55","Dark doom|26 80 22","Violin|30 92 35"],
"BST:9":["TREBLE GAIN","Transparent boost|50 8","Push the amp|54 20","Warm overdrive|48 45","Bright rhythm|64 36","Solo|50 66"],
"BST:10":["TONE DRIVE","Gritty rhythm|60 22","Rock riffs|54 52","Hard rock|56 66","Smooth solo|34 80","Near fuzz|42 98"],
"BST:11":["TONE GAIN TIGHT","Crunch|52 20 45","Hard rock|54 36 42","Tight metal|58 55 68","Drop tuning|60 52 82","Thick solo|48 64 22"],
"BST:nam":["GAIN BASS TREBLE","As captured|50 50 50","Less gain|32 50 52","More gain|68 50 50","Tighter lows|52 34 54","Brighter|50 48 66","Darker|50 54 36"],
"FX:11":["WAVE OCTAVE MIX FILTER SWEEP GLIDE","Sub bass|7 1 100 38 30 10","Fat lead|6 2 100 55 45 20","Screaming lead|5 2 100 62 55 25","8-bit|1 2 100 75 10 0","Soft layer|3 2 40 45 20 15","Trumpet|0 2 100 40 70 12"],
"FX:4":["SENS LEVEL TRIM","Gentle quack|38 50 50","Funk|58 50 50","Full sweep|80 50 50","Dark filter|50 50 25"],
"FX:5":["SWEEP","Heel (dark)|10","Parked middle|48","Solo honk|62","Toe (bright)|92"],
"FX:8":["ATTACK SENS DEPTH","Soft swell|30 50 100","Violin|55 50 100","Slow pad|82 55 100","Hide the pick|12 50 70"],
"FX:9":["SENS SPEED RANGE","Follow the pick|55 0 55","Funk|68 0 72","Slow sweep|50 22 60","Steady wobble|50 48 65","Deep|75 0 95"],
"FX:10":["FUZZ OCTAVE","Classic octave fuzz|65 100","Plain fuzz|60 0","Rough mix|72 50","Ring|40 100"],
"FX:12":["SHIFT MIX TONE","E flat tuning|0 100 50","D tuning|1 100 50","C sharp|2 100 52","C (heavy)|3 100 55","Octave down|11 100 45","Octaver (with your guitar)|11 50 40"],
"FX:6":["SENS","Slight bend|25","Medium|50","Wide|80"],
"FX:6n":["SHIFT MIX TONE","Octave up|24 100 45","Fifth up|19 100 48","Capo 2|14 100 50","12 string|24 45 55","Fifth below|7 45 50","Octave down|0 100 45"],
"FX:7":["HARMO BALANCE","Third up (twin guitars)|5 50","Sixth up|8 48","Third down|4 50","Fifth up|7 45","Octave up|9 42","Octave down|0 50"],
"MOD:1":["RATE DEPTH","Subtle|22 35","Classic|32 55","Wide|25 80","Fast shimmer|62 45"],
"MOD:2":["RATE DEPTH","Subtle|20 32","Clean arpeggios|30 52","80s|38 70","Wide and slow|14 78"],
"MOD:3":["RATE DEPTH F.BACK","Slow jet|12 70 65","Subtle movement|20 35 25","Metallic|18 60 88","Fast wobble|58 48 40","Rock rhythm|16 55 50"],
"MOD:4":["RATE DEPTH","Subtle|22 32","Classic|32 52","80s|40 72","Solo thickener|18 45"],
"MOD:5":["RATE DEPTH","Slow (chorale)|16 50","Medium|45 52","Fast (tremolo)|78 58","Organ|70 75"],
"MOD:6":["RATE DEPTH","Gentle|38 25","Surf|55 42","Worn tape|18 38","Seasick|30 78"],
"MOD:7":["SHIFT-L SHIFT-R MIX","Subtle width|42 58 40","Wide|30 70 50","80s solo|36 64 55","Out of tune piano|15 85 60"],
"MOD:8":["RATE DEPTH","Subtle|22 32","Classic|34 54","80s ballad|40 70","Slow and wide|15 72"],
"MOD:9":["RATE DEPTH TONE","Subtle|20 35 48","Studio|30 52 52","Bright 80s|38 66 66","Dark and slow|15 65 32"],
"MOD:10":["RATE DEPTH","Gentle pulse|35 35","Classic amp|48 55","Surf|62 62","Choppy|55 92","Slow swell|15 72"],
"MOD:11":["SPEED INTENSITY","Solo swirl|32 52","Slow sweep|12 62","Funk|42 48","Fast bubble|72 55"],
"MOD:12":["SPEED INTENSITY","Gentle|20 38","Slow sweep|10 62","Funk|42 52","Fast bubble|72 62"],
"MOD:13":["SPEED DEPTH","Slow psychedelic|18 72","Classic|38 65","Fast wobble|68 70","Gentle|28 38"],
"MOD:14":["DRY OCT_-1 OCT_+1 ATTACK FILTER","Add a bass|100 55 0 0 45","Octaver|60 90 0 0 50","Organ|55 60 65 25 60","12-string|100 0 42 0 72","Slow pad|30 65 70 78 50"],
"MOD:15":["SOUND MIX TONE SWEEP ATTACK MOTION","Church organ|0 65 50 50 50 50","String section|1 60 50 50 62 50","Warm pad|2 52 42 50 72 55","Bright pad|2 52 66 58 60 60","Synth lead|3 90 55 58 40 45","Quiet layer|2 28 45 50 65 50"],
"MOD:16":["TYPE MIX TONE DECAY MOTION","Ballad e-piano|0 62 42 62 35","Bright e-piano|0 65 66 50 25","Funky clav|1 75 62 32 45","Grand with guitar|2 50 52 60 30","Grand alone|2 100 52 60 30","Long sustain|0 60 48 88 40"],
"DLY:1":["LEVEL ms REPEAT NOTE","Slapback|38 110 8 2","Warm rhythm|28 320 25 4","Rock solo|34 380 32 6","Dotted eighth|38 360 32 5","Long and dark|30 400 55 6"],
"DLY:2":["LEVEL ms REPEAT MOD NOTE","Slapback with chorus|36 120 8 30 2","Clean arpeggios|32 380 32 40 5","80s solo|36 400 35 45 6","Ambient|44 600 62 55 6","Dotted eighth|38 375 34 25 5"],
"DLY:3":["LEVEL ms REPEAT NOTE","Rockabilly slap|42 120 8 2","Surf|38 180 20 2","Rock solo|36 400 34 6","Dub|48 450 72 5","Ambient|42 600 62 6"],
"DLY:4":["LEVEL ms REPEAT NOTE","Slapback|38 110 5 2","Doubling|42 45 0 0","Dotted eighth|46 375 32 5","Solo|34 450 32 6","Stadium|40 500 45 6","Ambient|44 700 66 6"],
"DLY:5":["D.LEVEL ms REPEAT NOTE","Wide slap|38 130 10 2","Moving rhythm|36 300 30 4","Dotted eighth|42 375 34 5","Solo|34 450 34 6","Ambient|44 650 62 6"],
"DLY:6":["LEVEL ms REPEAT NOTE","Wide slap|38 130 12 2","Left and right eighths|38 300 34 4","Dotted eighth|42 375 38 5","Wide solo|34 450 38 6","Ambient|44 650 66 6"],
"DLY:7":["LEVEL ms REPEAT NOTE","Hint behind you|30 400 15 6","Backwards solo|70 500 15 6","Dream|52 700 42 6","Short swells|48 250 25 4"],
"RVB:1":["LEVEL DECAY","A touch|20 32","Blues amp|32 45","Surf|58 62","Drenched|78 80"],
"RVB:2":["LEVEL DECAY","Studio|22 35","Solo|32 48","Ballad|42 62","Big and bright|55 78"],
"RVB:3":["MIX DECAY SHIM","A hint|25 50 25","Worship pad|45 72 50","Arpeggios|38 62 38","Cathedral|62 90 62"],
"RVB:4":["LEVEL DECAY TONE","Dry room|18 20 50","Live in a club|30 35 48","Big room|40 55 50","Dark room|35 42 25"],
"RVB:5":["LEVEL DECAY LIVELINESS PRE.D","Rock hall|25 42 48 20","Solo|32 52 52 35","Ballad|42 68 50 30","Concert hall|48 78 55 42","Ambient|60 92 55 25"],
"RVB:6":["MIX DECAY SHIM TONE","A hint|25 52 22 48","Worship pad|45 74 48 52","Arpeggios|38 62 35 58","Cathedral|62 92 62 48"],
"RVB:7":["MIX DECAY SHIM TONE","A hint|25 52 22 48","Wide pad|48 76 50 50","Choir|55 82 68 42","Cathedral|64 94 62 48"],
"RVB:8":["MIX DECAY SWELL TONE","Soft cloud|32 58 42 48","Ambient chords|48 76 55 50","Drone|68 96 68 40","Bright mist|42 68 45 68"],
"CAB:*":["MIC MIC_POSITION LOW_CUT HIGH_CUT","Classic SM57|0 1 80 9000","Bright and close|0 2 90 11000","Warm|1 0 70 6500","Studio condenser|2 1 60 11000","Tight metal|0 1 120 8000","Live into the PA|1 1 110 7500"],
"EQ:1":["0 1 2 3 4 5 6","Flat|50 50 50 50 50 50 50","Solo boost (mids)|40 46 56 68 66 56 48","Cut the mud|46 36 42 50 54 54 50","Scooped metal|62 56 42 34 44 60 58","Brighter|48 48 48 50 56 64 62","Live (less boom and fizz)|34 42 50 56 54 46 38"],
"EQ:2":["para","Flat|","Solo boost (mids)|90:0 900:4.5:1 2200:2:1 6000:0","Cut the mud|80:-3 280:-4:1.2 2500:1:1 8000:0","Scooped metal|100:3 600:-5:0.9 2800:2.5:1.2 8000:1","Live (less boom and fizz)|100:-5 250:-2:1 1600:2:1 6000:-4","Telephone|350:-15 1200:6:1 2500:2:1 3500:-15"]
};
// the three stock compressors, measured on the code of the pedal so that every style is about as loud as without the compressor
const QC47={1:["SENSITIVITY OUTPUT","CLEAN|25 18","JAZZ|12 23","FUNK|40 15","COUNTRY|60 14","BLUES|20 19","ROCK|35 16","LEAD|80 13","METAL|45 15"],
2:["SUSTAIN LEVEL ATTACK CLIPPING","CLEAN|45 20 0 70","JAZZ|40 28 1 65","FUNK|50 16 1 77","COUNTRY|60 14 0 86","BLUES|45 23 1 67","ROCK|50 16 1 74","LEAD|70 13 0 96","METAL|55 15 0 82"],
3:["THR LEVEL RATIO GAIN ATTACK RELEASE","CLEAN|50 35 30 50 40 50","JAZZ|55 34 15 40 55 60","FUNK|45 41 50 50 60 30","COUNTRY|42 67 70 55 15 45","BLUES|52 33 20 45 65 65","ROCK|46 46 45 50 45 40","LEAD|38 66 85 65 25 65","METAL|44 61 65 50 20 20"]};
const QK_NG=["SENS DECAY","Light|20 45","Medium|38 40","High gain|55 32","Tight metal|68 15"];
const nearIdx=(t,x)=>{ let k=0; t.forEach((v,i)=>{ if (v!==undefined && Math.abs(Math.log(v/x))<Math.abs(Math.log(t[k]/x))) k=i; }); return k; };
function qkKey(id,mid){ if (id==="NG") return QK_NG; if (id==="CAB") return QK["CAB:*"]; if (id==="AMP" && namIdx(mid)>=0) return QK["AMP:nam"]; if (id==="BST" && drvIdx(mid)>=0) return QK["BST:nam"]; if (id==="FX" && mid<4) return QC47[mid]; if (id==="FX" && mid===6 && v50()) return QK["FX:6n"]; return QK[id+":"+mid]; }
// a copy of what plays now with the knobs of one quick setting
function qkBlob(id,mid,row){ const t=qkKey(id,mid), m=modelOf(id,mid); if (!t || !m || !blob) return null; const b=blob.slice(), put=(w,v)=>{ b[0x58+2*w]=(v>>7)&127; b[0x59+2*w]=v&127; };
  const a=t[row].split("|")[1].trim();
  if (t[0]==="para"){ const F=f=>nearIdx(PEQ_FREQ,f), Gn=g=>Math.round((g+18)*10), Qv=q=>Math.max(1,Math.min(41,Math.round((q-.1)*41/9.9))), p=a?a.split(" ").map(x=>x.split(":").map(Number)):null;
    if (!p){ [1,4,7,10].forEach(w=>put(w,180)); return b; } put(0,F(p[0][0])); put(1,Gn(p[0][1])); [1,2].forEach(i=>{ put(3*i,F(p[i][0])); put(3*i+1,Gn(p[i][1])); put(3*i+2,Qv(p[i][2])); }); put(9,F(p[3][0])); put(10,Gn(p[3][1])); return b; }
  const v=a.split(/\s+/).map(Number); if (id==="EQ"){ v.forEach((x,w)=>put(w,x)); return b; }
  t[0].split(" ").forEach((k,i)=>{ const lb=k==="ms"?"TIME":k==="NOTE"?"NOTE (SUB D)":k.replace(/_/g," "), c=m.controls.find(c=>c.label===lb); if (!c) return; let x=v[i];
    if (k==="ms"){ if (b[177]===1) return; x=nearIdx(DATA.tables.dly[c.t],x); } else if (c.fmt==="lowCut"||c.fmt==="highCut") x=nearIdx(DATA.tables[c.fmt],x);
    b[c.off]=Math.max(c.min??0,Math.min(c.kind==="select"?c.options.length-1:c.max??100,x)); });
  return b; }
function qkRow(id,mid){ const t=qkKey(id,mid); if (!t || !modelOf(id,mid)) return null;
  const now=hx(blob), box=el("div",{class:"qk"}), lab=id==="FX"&&mid<4?"STYLE":"QUICK SETTINGS";
  t.slice(1).forEach((s,i)=>{ const nm=s.split("|")[0], on=hx(qkBlob(id,mid,i+1))===now, x=el("button",{type:"button",class:on?"on":"","aria-pressed":on?"true":"false"},nm);
    x.onclick=()=>{ if (applying) return; const b=qkBlob(id,mid,i+1); noteUndo("qk"+Date.now()); applySnapshot({blob:b,chain:chain.slice(),nam:nbSnap()}, modelOf(id,mid).name+": "+nm); for (const y of box.children) y.classList.toggle("on",y===x); }; box.append(x); });
  return el("div",{class:"qkw"},el("div",{class:"cl"},el("span",{},lab)),box); }
