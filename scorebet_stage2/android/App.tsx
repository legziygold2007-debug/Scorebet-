import React, {useMemo, useState} from "react";
import {SafeAreaView,ScrollView,StatusBar,Text,View,Pressable,TextInput,StyleSheet} from "react-native";
type Outcome={label:string;odd:number};
type Match={id:number;league:string;home:string;away:string;outcomes:Outcome[]};
type Pick={key:string;match:string;selection:string;odd:number};
const GAMES:Match[]=[
{id:1,league:"ENGLISH PREMIER LEAGUE",home:"Arsenal",away:"Chelsea",outcomes:[{label:"Arsenal",odd:1.85},{label:"Draw",odd:3.6},{label:"Chelsea",odd:4.2}]},
{id:2,league:"SPANISH LA LIGA",home:"Real Madrid",away:"Barcelona",outcomes:[{label:"Real Madrid",odd:2.1},{label:"Draw",odd:3.4},{label:"Barcelona",odd:2.9}]},
{id:3,league:"ITALIAN SERIE A",home:"Inter Milan",away:"Juventus",outcomes:[{label:"Inter",odd:1.95},{label:"Draw",odd:3.2},{label:"Juventus",odd:3.8}]}
];
const C={bg:"#071d14",panel:"#102d20",panel2:"#183c29",lime:"#c7f52b",white:"#f7fff9",muted:"#a8c3b2",line:"#294938"};
export default function App(){
 const [tab,setTab]=useState("Home"),[picks,setPicks]=useState<Pick[]>([]),[stake,setStake]=useState("1000"),[notice,setNotice]=useState("");
 const combined=useMemo(()=>picks.reduce((a,p)=>a*p.odd,1),[picks]);
 const toggle=(m:Match,o:Outcome,i:number)=>{const key=`${m.id}-${i}`;setPicks(old=>old.some(p=>p.key===key)?old.filter(p=>p.key!==key):[...old.filter(p=>!p.key.startsWith(`${m.id}-`)),{key,match:`${m.home} vs ${m.away}`,selection:o.label,odd:o.odd}]);setNotice("");};
 const Button=({title,onPress,selected=false}:any)=><Pressable onPress={onPress} style={[s.button,selected&&s.selected]}><Text style={[s.buttonText,selected&&{color:C.bg}]}>{title}</Text></Pressable>;
 return <SafeAreaView style={s.safe}><StatusBar barStyle="light-content" backgroundColor={C.bg}/><ScrollView contentContainerStyle={s.container}>
  <View style={s.header}><View style={s.brandMark}><Text style={{fontSize:23}}>⚽</Text></View><View style={{flex:1}}><Text style={s.brand}>SCORE<Text style={{color:C.lime}}>BET</Text></Text><Text style={s.tagline}>YOUR GAME. YOUR MOMENT.</Text></View><Text style={s.demo}>DEMO</Text></View>
  <View style={s.wallet}><View><Text style={s.mutedSmall}>DEMO WALLET BALANCE</Text><Text style={s.balance}>₦50,000.00</Text></View><Text style={s.demo}>ILLUSTRATIVE</Text></View>
  <View style={s.tabs}>{["Home","Live","My Bets","Wallet"].map(t=><Pressable key={t} onPress={()=>setTab(t)} style={[s.tab,tab===t&&s.tabActive]}><Text style={[s.tabText,tab===t&&{color:C.bg}]}>{t}</Text></Pressable>)}</View>
  {tab==="Home"?<>
   <Text style={s.heading}>Top Football</Text><Text style={s.muted}>Featured match markets</Text>
   {GAMES.map(m=><View key={m.id} style={s.card}><Text style={s.league}>{m.league}</Text><View style={s.teams}><Text style={s.team}>{m.home}</Text><Text style={s.vs}>VS</Text><Text style={s.team}>{m.away}</Text></View><View style={s.odds}>{m.outcomes.map((o,i)=>{const selected=picks.some(p=>p.key===`${m.id}-${i}`);return <View key={i} style={{flex:1}}><Button title={`${o.label}\n${o.odd.toFixed(2)}`} selected={selected} onPress={()=>toggle(m,o,i)}/></View>})}</View></View>)}
   <View style={s.card}><View style={s.row}><Text style={s.cardTitle}>Your bet slip</Text><Text style={s.demo}>{picks.length} PICKS</Text></View>
    {!picks.length?<Text style={s.muted}>Select an odd above to add it to your demo slip.</Text>:<>
     {picks.map(p=><View key={p.key} style={s.pick}><View style={{flex:1}}><Text style={s.white}>{p.match}</Text><Text style={s.muted}>{p.selection}</Text></View><Text style={s.lime}>{p.odd.toFixed(2)}</Text></View>)}
     <Text style={s.label}>Stake amount (demo ₦)</Text><TextInput value={stake} onChangeText={setStake} keyboardType="numeric" style={s.input}/>
     <View style={s.row}><Text style={s.muted}>Combined odds</Text><Text style={s.white}>{combined.toFixed(2)}</Text></View>
     <View style={[s.row,{marginTop:10}]}><Text style={s.muted}>Potential return</Text><Text style={s.bigLime}>₦{(Number(stake||0)*combined).toLocaleString("en-NG",{maximumFractionDigits:2})}</Text></View>
     <Pressable style={s.primary} onPress={()=>setNotice("Demo only: no real bet has been submitted.")}><Text style={s.primaryText}>Review demo bet</Text></Pressable>
     {!!notice&&<Text style={s.notice}>{notice}</Text>}
    </>}
   </View>
  </>:<View style={s.card}><Text style={s.cardTitle}>{tab==="Live"?"Live Centre":tab==="My Bets"?"My Bets":"My Wallet"}</Text><Text style={s.muted}>{tab==="Live"?"No live sports feed is connected. Fixtures are illustrative.":tab==="My Bets"?"No submitted bets. This prototype does not place or settle wagers.":"Demo balance: ₦50,000.00. No real funds are held. Deposits and withdrawals are not connected."}</Text></View>}
  <Text style={s.footer}>18+ ONLY · PLAY RESPONSIBLY · SCOREBET PROTOTYPE</Text>
 </ScrollView></SafeAreaView>;
}
const s=StyleSheet.create({
safe:{flex:1,backgroundColor:C.bg},container:{padding:16,paddingBottom:35},header:{flexDirection:"row",alignItems:"center",gap:10,marginBottom:18},brandMark:{width:44,height:44,borderRadius:13,backgroundColor:C.lime,alignItems:"center",justifyContent:"center"},brand:{fontSize:25,fontWeight:"900",color:C.white,letterSpacing:-1},tagline:{fontSize:9,color:C.muted,letterSpacing:1.2},demo:{fontSize:10,color:C.lime,borderColor:"#50712a",borderWidth:1,borderRadius:30,paddingHorizontal:9,paddingVertical:6,fontWeight:"800"},wallet:{backgroundColor:C.panel,borderColor:C.line,borderWidth:1,borderRadius:16,padding:15,flexDirection:"row",justifyContent:"space-between",alignItems:"center"},mutedSmall:{fontSize:10,color:C.muted},balance:{fontSize:24,color:C.white,fontWeight:"800",marginTop:3},tabs:{flexDirection:"row",backgroundColor:"#0d281b",padding:4,borderRadius:13,marginVertical:15},tab:{flex:1,paddingVertical:11,alignItems:"center",borderRadius:10},tabActive:{backgroundColor:C.lime},tabText:{fontSize:12,color:C.muted,fontWeight:"700"},heading:{fontSize:23,color:C.white,fontWeight:"800",marginTop:4},muted:{fontSize:12,color:C.muted,marginTop:4},card:{backgroundColor:C.panel,borderColor:C.line,borderWidth:1,borderRadius:16,padding:14,marginTop:12},league:{fontSize:10,color:C.muted,fontWeight:"800",letterSpacing:.6},teams:{flexDirection:"row",justifyContent:"space-between",alignItems:"center",marginVertical:18},team:{color:C.white,fontWeight:"800",fontSize:14,width:"42%",textAlign:"center"},vs:{color:C.lime,fontWeight:"900"},odds:{flexDirection:"row",gap:6},button:{backgroundColor:C.panel2,borderColor:"#355c43",borderWidth:1,borderRadius:10,paddingVertical:10,paddingHorizontal:3,alignItems:"center",minHeight:52,justifyContent:"center"},selected:{backgroundColor:C.lime,borderColor:C.lime},buttonText:{color:C.white,fontSize:11,fontWeight:"700",textAlign:"center"},row:{flexDirection:"row",justifyContent:"space-between",alignItems:"center"},cardTitle:{color:C.white,fontSize:17,fontWeight:"800"},pick:{flexDirection:"row",justifyContent:"space-between",paddingVertical:10,borderBottomColor:C.line,borderBottomWidth:1},white:{color:C.white,fontWeight:"600"},lime:{color:C.lime,fontWeight:"800"},label:{color:C.muted,fontSize:12,marginTop:14},input:{backgroundColor:"#081e15",borderColor:C.line,borderWidth:1,borderRadius:10,color:C.white,padding:12,marginTop:7,marginBottom:12},bigLime:{color:C.lime,fontSize:19,fontWeight:"900"},primary:{backgroundColor:C.lime,borderRadius:11,padding:14,alignItems:"center",marginTop:13},primaryText:{color:C.bg,fontWeight:"900"},notice:{backgroundColor:"#1b422d",color:C.lime,padding:10,borderRadius:9,fontSize:12,marginTop:10},footer:{textAlign:"center",color:C.muted,fontSize:10,marginTop:25}
});
