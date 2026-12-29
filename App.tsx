import React, { useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import GoalChat from './src/GoalChat';
import { BookingScreen, LearningScreen, MoreScreen, ResearchScreen, SupportScreen, VoiceScreen } from './src/FeatureScreens';
import { StatusBar } from 'expo-status-bar';
import {
  SafeAreaView, ScrollView, StyleSheet, Text, View,
  Pressable, TextInput, KeyboardAvoidingView, Platform,
} from 'react-native';

type Task = { id: string; title: string; done: boolean };
type Goal = { id: string; title: string; category: string; color: string; tasks: Task[] };
type ActivityDay = { date: string; count: number };
const dateKey = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

const initialGoals: Goal[] = [
  { id: '1', title: 'Learn Software Development', category: 'Learning', color: '#75A7FF', tasks: [
    { id: '1a', title: 'Study React Native for 30 minutes', done: false },
    { id: '1b', title: 'Build one app screen', done: false },
    { id: '1c', title: 'Review yesterday’s code', done: false },
  ]},
  { id: '2', title: 'Daily Fitness', category: 'Health', color: '#5DD6B0', tasks: [
    { id: '2a', title: 'Walk for 20 minutes', done: false },
    { id: '2b', title: 'Drink enough water', done: false },
  ]},
  { id: '3', title: 'Read More Books', category: 'Personal', color: '#B69CFF', tasks: [
    { id: '3a', title: 'Read 10 pages', done: false },
    { id: '3b', title: 'Write a short summary', done: false },
  ]},
];

const C = {
  bg: '#08111F', panel: '#111E30', panel2: '#172840', line: '#263B56',
  text: '#F4F7FC', muted: '#9AACC3', blue: '#75A7FF', mint: '#5DD6B0',
  purple: '#B69CFF', orange: '#FFBE78',
};

export default function App() {
  const [tab, setTab] = useState('Home');
  const [goals, setGoals] = useState<Goal[]>(initialGoals);
  const [newGoal, setNewGoal] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [history, setHistory] = useState<ActivityDay[]>([]);
  const [storageReady, setStorageReady] = useState(false);

  useEffect(() => {
    let mounted = true;
    AsyncStorage.getItem('goal-ai-state-v1')
      .then(raw => {
        if (!mounted) return;
        if (raw) {
          const saved = JSON.parse(raw);
          if (Array.isArray(saved.goals)) setGoals(saved.goals);
          if (Array.isArray(saved.history) && saved.history.every((item: unknown) => typeof item === 'object' && item !== null && 'date' in item && 'count' in item)) setHistory(saved.history as ActivityDay[]);
        }
      })
      .catch(error => console.warn('Could not load saved goals:', error))
      .finally(() => { if (mounted) setStorageReady(true); });
    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    if (!storageReady) return;
    AsyncStorage.setItem('goal-ai-state-v1', JSON.stringify({ goals, history }))
      .catch(error => console.warn('Could not save goals:', error));
  }, [goals, history, storageReady]);

  const allTasks = goals.flatMap(g => g.tasks);
  const doneTasks = allTasks.filter(t => t.done).length;
  const percent = allTasks.length ? Math.round(doneTasks / allTasks.length * 100) : 0;
  const todayTasks = goals.flatMap(g => g.tasks.filter(t => !t.done).map(t => ({ ...t, goal: g.title, goalId: g.id }))).slice(0, 4);
  const todayKey = dateKey(new Date());
  const historyDays = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(); date.setDate(date.getDate() - (6 - index));
    const key = dateKey(date);
    return { key, label: date.toLocaleDateString(undefined, { weekday: 'short' }), count: history.find(item => item.date === key)?.count || 0 };
  });
  let streakCursor = new Date();
  if (!(history.find(item => item.date === todayKey)?.count || 0)) streakCursor.setDate(streakCursor.getDate() - 1);
  let currentStreak = 0;
  for (let index = 0; index < 365; index += 1) {
    const key = dateKey(streakCursor);
    if (!(history.find(item => item.date === key)?.count || 0)) break;
    currentStreak += 1; streakCursor.setDate(streakCursor.getDate() - 1);
  }

  const toggleTask = (goalId: string, taskId: string) => {
    const wasDone = goals.find(goal => goal.id === goalId)?.tasks.find(task => task.id === taskId)?.done || false;
    setGoals(current => current.map(g => g.id !== goalId ? g : {
      ...g, tasks: g.tasks.map(t => t.id !== taskId ? t : { ...t, done: !t.done }),
    }));
    setHistory(current => {
      const key = dateKey(new Date());
      const existing = current.find(item => item.date === key);
      const count = Math.max(0, (existing?.count || 0) + (wasDone ? -1 : 1));
      return [...current.filter(item => item.date !== key), { date: key, count }].slice(-30);
    });
  };

  const addGoal = () => {
    const title = newGoal.trim();
    if (!title) return;
    setGoals(current => [...current, {
      id: String(Date.now()), title, category: 'Personal', color: C.blue,
      tasks: [{ id: String(Date.now()) + 'a', title: 'Define the first small step', done: false }],
    }]);
    setNewGoal('');
    setShowAdd(false);
    setTab('Goals');
  };

  const [chatPrompt, setChatPrompt] = useState('');
  const openChatWithPrompt = (prompt: string) => { setChatPrompt(prompt); setTab('Coach'); };

  const greeting = useMemo(() => {
    const h = new Date().getHours();
    return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
  }, []);

  const Header = () => (
    <View style={s.header}>
      <View>
        <Text style={s.kicker}>YOUR PERSONAL GOAL COMPANION</Text>
        <Text style={s.brand}>GOAL <Text style={{ color: C.blue }}>AI</Text></Text>
      </View>
      <Pressable style={s.avatar} onPress={() => setTab('More')}><Text style={s.avatarText}>G</Text></Pressable>
    </View>
  );

  const SectionTitle = ({ title, action, onPress }: { title: string; action?: string; onPress?: () => void }) => (
    <View style={s.sectionHead}><Text style={s.sectionTitle}>{title}</Text>
      {!!action && <Pressable onPress={onPress}><Text style={s.action}>{action}</Text></Pressable>}
    </View>
  );

  const Home = () => (
    <>
      <View style={s.welcome}>
        <Text style={s.greeting}>{greeting} 👋</Text>
        <Text style={s.heroTitle}>Small steps. Big progress.</Text>
        <Text style={s.heroSub}>আজকের ছোট ছোট কাজগুলোই আপনাকে লক্ষ্যের কাছে নিয়ে যাবে।</Text>
        <View style={s.progressRow}>
          <View style={s.ring}><Text style={s.ringNumber}>{percent}%</Text><Text style={s.ringLabel}>DONE</Text></View>
          <View style={{ flex: 1 }}>
            <Text style={s.whiteStrong}>তুমি দারুণ এগোচ্ছো!</Text>
            <Text style={s.mutedSmall}>{doneTasks} of {allTasks.length} tasks completed</Text>
            <View style={s.track}><View style={[s.fill, { width: percent + '%' }]} /></View>
            <Text style={s.mutedTiny}>Keep your momentum going ✨</Text>
          </View>
        </View>
      </View>

      <View style={s.statsRow}>
        <View style={s.statCard}><Text style={s.statIcon}>🎯</Text><Text style={s.statValue}>{goals.length}</Text><Text style={s.statLabel}>Active goals</Text></View>
        <View style={s.statCard}><Text style={s.statIcon}>⚡</Text><Text style={s.statValue}>{currentStreak} days</Text><Text style={s.statLabel}>Current streak</Text></View>
        <View style={s.statCard}><Text style={s.statIcon}>✓</Text><Text style={s.statValue}>{doneTasks}</Text><Text style={s.statLabel}>Tasks done</Text></View>
      </View>

      <SectionTitle title="Today's priorities" action="View all" onPress={() => setTab('Goals')} />
      <View style={s.card}>
        {todayTasks.length === 0 ? <Text style={s.muted}>সব কাজ শেষ! আজকের জন্য অসাধারণ কাজ করেছেন। 🎉</Text> :
          todayTasks.map((task, i) => (
            <Pressable key={task.id} style={[s.taskRow, i > 0 && s.topLine]} onPress={() => toggleTask(task.goalId, task.id)}>
              <View style={s.emptyCheck}><Text style={s.checkText}>✓</Text></View>
              <View style={{ flex: 1 }}><Text style={s.taskTitle}>{task.title}</Text><Text style={s.taskMeta}>{task.goal}</Text></View>
              <Text style={s.chevron}>›</Text>
            </Pressable>
          ))}
      </View>

      <SectionTitle title="Your active goals" action="See all" onPress={() => setTab('Goals')} />
      {goals.slice(0, 3).map(g => <GoalCard key={g.id} goal={g} onToggle={toggleTask} />)}

      <SectionTitle title="This week" action="Progress" onPress={() => setTab('Progress')} />
      <View style={s.card}>
        <View style={s.chartHead}><Text style={s.whiteStrong}>Task activity</Text><Text style={s.mutedSmall}>Last 7 days</Text></View>
        <View style={s.chart}>
          {historyDays.map((day, i) => <View key={day.key} style={s.barCol}>
            <View style={[s.bar, { height: 12 + day.count * 12, backgroundColor: i === 6 ? C.blue : '#355174' }]} />
            <Text style={s.day}>{day.label}</Text>
          </View>)}
        </View>
      </View>
      <View style={s.coachBanner}>
        <View style={{ flex: 1 }}><Text style={s.coachKicker}>AI GOAL COACH</Text><Text style={s.coachTitle}>Need a little direction?</Text><Text style={s.coachSub}>Turn your big goal into a simple action plan.</Text></View>
        <Pressable style={s.coachButton} onPress={() => setTab('Coach')}><Text style={s.coachButtonText}>Ask AI →</Text></Pressable>
      </View>
    </>
  );

  const Goals = () => (
    <>
      <View style={s.pageIntro}><Text style={s.pageTitle}>Your goals</Text><Text style={s.pageSub}>একটি করে পদক্ষেপ, প্রতিদিন একটু উন্নতি।</Text></View>
      <Pressable style={s.addButton} onPress={() => setShowAdd(v => !v)}><Text style={s.addButtonText}>＋  Create a new goal</Text></Pressable>
      {showAdd && <View style={s.card}>
        <Text style={s.fieldLabel}>What do you want to achieve?</Text>
        <TextInput value={newGoal} onChangeText={setNewGoal} placeholder="e.g. Learn English" placeholderTextColor="#71849D" style={s.input} />
        <Pressable style={s.primaryButton} onPress={addGoal}><Text style={s.primaryText}>Create goal</Text></Pressable>
      </View>}
      {goals.map(g => <GoalCard key={g.id} goal={g} onToggle={toggleTask} expanded />)}
    </>
  );

  const Progress = () => (
    <>
      <View style={s.pageIntro}><Text style={s.pageTitle}>Your progress</Text><Text style={s.pageSub}>Consistency beats perfection.</Text></View>
      <View style={s.bigStat}><Text style={s.kicker}>OVERALL COMPLETION</Text><Text style={s.bigPercent}>{percent}%</Text><View style={s.track}><View style={[s.fill, { width: percent + '%' }]} /></View><Text style={s.mutedSmall}>{doneTasks} completed out of {allTasks.length} tasks</Text></View>
      <SectionTitle title="Weekly activity" />
      <View style={s.card}><View style={s.chart}>{historyDays.map((day,i)=><View key={day.key} style={s.barCol}><Text style={s.barValue}>{day.count}</Text><View style={[s.bar,{height:16+day.count*15,backgroundColor:i===6?C.blue:'#355174'}]}/><Text style={s.day}>{day.label}</Text></View>)}</View></View>
      <SectionTitle title="Goal breakdown" />
      {goals.map(g => <GoalCard key={g.id} goal={g} onToggle={toggleTask} />)}
    </>
  );

  const Profile = () => (
    <>
      <View style={s.pageIntro}><Text style={s.pageTitle}>Profile</Text><Text style={s.pageSub}>Your personal space.</Text></View>
      <View style={[s.card,{alignItems:'center',padding:28}]}><View style={[s.avatar,{width:70,height:70,borderRadius:24,marginBottom:12}]}><Text style={{color:C.blue,fontSize:28,fontWeight:'900'}}>G</Text></View><Text style={s.whiteStrong}>Goal AI User</Text><Text style={s.mutedSmall}>Your goals, your journey.</Text></View>
      <Pressable style={[s.card,s.menuRow]} onPress={() => setTab('Support')}><Text style={s.menuIcon}>?</Text><Text style={s.taskTitle}>Help & support</Text><Text style={s.chevron}>›</Text></Pressable>
      <Pressable style={[s.card,s.menuRow]} onPress={() => setTab('Learning')}><Text style={s.menuIcon}>▦</Text><Text style={s.taskTitle}>Learning Hub</Text><Text style={s.chevron}>›</Text></Pressable>
      <View style={s.card}><Text style={s.taskTitle}>Your privacy</Text><Text style={s.mutedSmall}>Goals, progress, chat history, appointment requests and support notes are stored locally on this device. AI messages are processed by the Hermes runtime you configured.</Text></View>
      <Text style={s.footerNote}>GOAL AI • Build a life you’re proud of.</Text>
    </>
  );

  return (
    <SafeAreaView style={s.safe}>
      <StatusBar style="light" />
      <KeyboardAvoidingView style={s.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        {tab === 'Learning' ? <LearningScreen onAsk={openChatWithPrompt} />
        : tab === 'Booking' ? <BookingScreen />
        : tab === 'Support' ? <SupportScreen />
        : tab === 'Voice' ? <VoiceScreen onOpenChat={openChatWithPrompt} />
        : tab === 'Research' ? <ResearchScreen onOpenChat={openChatWithPrompt} />
        : tab === 'More' ? <MoreScreen onNavigate={setTab} />
        : <ScrollView contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
          <Header />
          {tab === 'Home' && <Home />}
          {tab === 'Goals' && <Goals />}
          {tab === 'Progress' && <Progress />}
          {tab === 'Profile' && <Profile />}
          {tab === 'Coach' && <View style={s.coachScreen}><View style={s.pageIntro}><Text style={s.pageTitle}>AI Goal Coach</Text><Text style={s.pageSub}>আপনার লক্ষ্য নিয়ে কথা বলুন, পরবর্তী পদক্ষেপ ঠিক করুন।</Text></View><View style={s.chatWrap}><GoalChat initialPrompt={chatPrompt} onPromptConsumed={() => setChatPrompt('')} /></View></View>}
        </ScrollView>}
        <View style={s.bottomBar}>
          {[['Home','⌂'],['Goals','◎'],['Learning','▦'],['Coach','✦'],['More','•••']].map(([name,icon])=>(
            <Pressable key={name} style={s.navItem} onPress={()=>setTab(name)}>
              <Text style={[s.navIcon,tab===name&&s.navActive]}>{icon}</Text>
              <Text style={[s.navLabel,tab===name&&s.navActive]}>{name}</Text>
            </Pressable>
          ))}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function GoalCard({ goal, onToggle, expanded = false }: { goal: Goal; onToggle: (goalId: string, taskId: string) => void; expanded?: boolean }) {
  const done = goal.tasks.filter(t=>t.done).length;
  const pct = goal.tasks.length ? Math.round(done/goal.tasks.length*100) : 0;
  return <View style={s.goalCard}>
    <View style={s.goalTop}><View style={[s.goalDot,{backgroundColor:goal.color}]} /><View style={{flex:1}}><Text style={s.goalTitle}>{goal.title}</Text><Text style={s.goalCategory}>{goal.category}</Text></View><Text style={s.goalPct}>{pct}%</Text></View>
    <View style={s.track}><View style={[s.fill,{width:pct+'%',backgroundColor:goal.color}]} /></View>
    <Text style={s.goalMeta}>{done} of {goal.tasks.length} steps completed</Text>
    {(expanded || goal.tasks.some(t=>!t.done)) && goal.tasks.map(t=><Pressable key={t.id} style={s.goalTask} onPress={()=>onToggle(goal.id,t.id)}><View style={[s.smallCheck,t.done&&{backgroundColor:goal.color,borderColor:goal.color}]}><Text style={{color:C.bg,fontSize:10,fontWeight:'900'}}>{t.done?'✓':''}</Text></View><Text style={[s.goalTaskText,t.done&&s.taskDone]}>{t.title}</Text></Pressable>)}
  </View>;
}

const s = StyleSheet.create({
  safe:{flex:1,backgroundColor:C.bg}, screen:{flex:1,backgroundColor:C.bg}, content:{paddingHorizontal:20,paddingTop:12,paddingBottom:28},
  header:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',marginBottom:24}, kicker:{color:C.muted,fontSize:9,letterSpacing:1.6,fontWeight:'800'}, brand:{color:C.text,fontSize:25,fontWeight:'900',letterSpacing:1.2,marginTop:4},
  avatar:{width:44,height:44,borderRadius:15,backgroundColor:C.panel2,borderWidth:1,borderColor:C.line,alignItems:'center',justifyContent:'center'},avatarText:{color:C.blue,fontSize:18,fontWeight:'900'},
  welcome:{backgroundColor:'#142944',borderRadius:24,padding:20,borderWidth:1,borderColor:'#294667',marginBottom:16},greeting:{color:C.blue,fontSize:13,fontWeight:'800'},heroTitle:{color:C.text,fontSize:24,fontWeight:'900',marginTop:8},heroSub:{color:'#B3C3D8',fontSize:12,lineHeight:19,marginTop:7},
  progressRow:{flexDirection:'row',alignItems:'center',gap:17,marginTop:22},ring:{width:82,height:82,borderRadius:41,borderWidth:6,borderColor:C.mint,alignItems:'center',justifyContent:'center'},ringNumber:{color:C.text,fontSize:20,fontWeight:'900'},ringLabel:{color:C.muted,fontSize:8,letterSpacing:1,fontWeight:'800'},whiteStrong:{color:C.text,fontSize:14,fontWeight:'800'},mutedSmall:{color:C.muted,fontSize:10,marginTop:5},mutedTiny:{color:C.muted,fontSize:9,marginTop:7},
  track:{height:6,backgroundColor:'#2B3D55',borderRadius:9,overflow:'hidden',marginTop:11},fill:{height:6,backgroundColor:C.mint,borderRadius:9},statsRow:{flexDirection:'row',gap:9,marginBottom:24},statCard:{flex:1,backgroundColor:C.panel,borderRadius:16,padding:12,borderWidth:1,borderColor:C.line},statIcon:{fontSize:15},statValue:{color:C.text,fontSize:16,fontWeight:'900',marginTop:7},statLabel:{color:C.muted,fontSize:9,marginTop:3},
  sectionHead:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',marginTop:5,marginBottom:12},sectionTitle:{color:C.text,fontSize:16,fontWeight:'900'},action:{color:C.blue,fontSize:11,fontWeight:'800'},
  card:{backgroundColor:C.panel,borderRadius:18,padding:15,borderWidth:1,borderColor:C.line,marginBottom:22},taskRow:{flexDirection:'row',alignItems:'center',gap:12,paddingVertical:11},topLine:{borderTopWidth:1,borderTopColor:C.line},emptyCheck:{width:21,height:21,borderRadius:7,borderWidth:1.5,borderColor:'#536A85',alignItems:'center',justifyContent:'center'},checkText:{color:C.mint,fontSize:12},taskTitle:{color:C.text,fontSize:12,fontWeight:'700'},taskMeta:{color:C.muted,fontSize:9,marginTop:4},chevron:{color:C.muted,fontSize:23},
  goalCard:{backgroundColor:C.panel,borderRadius:18,padding:15,borderWidth:1,borderColor:C.line,marginBottom:12},goalTop:{flexDirection:'row',alignItems:'center',gap:10},goalDot:{width:10,height:10,borderRadius:5},goalTitle:{color:C.text,fontSize:13,fontWeight:'800'},goalCategory:{color:C.muted,fontSize:9,marginTop:3},goalPct:{color:C.text,fontSize:13,fontWeight:'900'},goalMeta:{color:C.muted,fontSize:9,marginTop:7},goalTask:{flexDirection:'row',alignItems:'center',gap:9,marginTop:12},smallCheck:{width:18,height:18,borderRadius:6,borderWidth:1,borderColor:'#536A85',alignItems:'center',justifyContent:'center'},goalTaskText:{color:'#C7D3E2',fontSize:10,flex:1},taskDone:{color:'#71849D',textDecorationLine:'line-through'},
  chartHead:{flexDirection:'row',justifyContent:'space-between'},chart:{height:130,flexDirection:'row',alignItems:'flex-end',justifyContent:'space-around',paddingTop:15},barCol:{alignItems:'center',justifyContent:'flex-end',flex:1,height:'100%'},bar:{width:15,borderRadius:6,marginTop:'auto'},day:{color:C.muted,fontSize:9,marginTop:8},barValue:{color:C.muted,fontSize:9,marginBottom:4},
  coachBanner:{backgroundColor:'#1A2D49',borderRadius:18,padding:16,flexDirection:'row',alignItems:'center',gap:10,marginBottom:12,borderWidth:1,borderColor:'#304A6D'},coachKicker:{color:C.blue,fontSize:9,fontWeight:'900',letterSpacing:1.3},coachTitle:{color:C.text,fontSize:14,fontWeight:'900',marginTop:6},coachSub:{color:C.muted,fontSize:10,marginTop:4},coachButton:{backgroundColor:C.blue,borderRadius:12,paddingHorizontal:13,paddingVertical:11},coachButtonText:{color:'#091426',fontSize:10,fontWeight:'900'},
  pageIntro:{marginBottom:20},pageTitle:{color:C.text,fontSize:26,fontWeight:'900'},pageSub:{color:C.muted,fontSize:12,marginTop:6},addButton:{backgroundColor:C.blue,borderRadius:14,padding:15,alignItems:'center',marginBottom:15},addButtonText:{color:'#071426',fontSize:13,fontWeight:'900'},fieldLabel:{color:C.text,fontSize:11,fontWeight:'800',marginBottom:8},input:{backgroundColor:'#0B1728',borderWidth:1,borderColor:C.line,borderRadius:12,padding:12,color:C.text,fontSize:13},primaryButton:{backgroundColor:C.mint,borderRadius:12,padding:13,alignItems:'center',marginTop:12},primaryText:{color:'#062019',fontSize:12,fontWeight:'900'},
  bigStat:{backgroundColor:'#142944',borderRadius:20,padding:20,borderWidth:1,borderColor:'#294667',marginBottom:20},bigPercent:{color:C.text,fontSize:42,fontWeight:'900',marginTop:8},menuRow:{flexDirection:'row',alignItems:'center',gap:12,marginBottom:10},menuIcon:{color:C.blue,fontSize:17,width:25},footerNote:{color:C.muted,fontSize:10,textAlign:'center',marginTop:20,marginBottom:20},
  coachScreen:{flex:1,minHeight:500},chatWrap:{height:560,backgroundColor:C.panel,borderRadius:18,overflow:'hidden',borderWidth:1,borderColor:C.line},bottomBar:{height:68,backgroundColor:'#0D1929',borderTopWidth:1,borderTopColor:C.line,flexDirection:'row',justifyContent:'space-around',alignItems:'center'},navItem:{alignItems:'center',justifyContent:'center',minWidth:54,paddingVertical:6},navIcon:{color:'#7E91AA',fontSize:18,fontWeight:'800'},navLabel:{color:'#7E91AA',fontSize:9,marginTop:3,fontWeight:'700'},navActive:{color:C.blue},muted:{color:C.muted},footer:{color:C.muted},
});