import { useState } from 'react';
import GoalChat from './src/GoalChat';
import {
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
  Pressable,
} from 'react-native';

const shortcuts = [
  { icon: '⌕', title: 'Deep Research', subtitle: 'তথ্য খুঁজুন ও বিশ্লেষণ করুন', status: 'শিগগিরই' },
  { icon: '</>', title: 'Coding Agent', subtitle: 'কোড লিখুন ও সমস্যা সমাধান করুন', status: 'শিগগিরই' },
  { icon: '♫', title: 'Voice Assistant', subtitle: 'কথা বলে AI ব্যবহার করুন', status: 'শিগগিরই' },
  { icon: '◷', title: 'Automations', subtitle: 'কাজের সময়সূচি ও রিমাইন্ডার', status: 'শিগগিরই' },
];

export default function App() {
  const [activeTab, setActiveTab] = useState('হোম');

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor="#080D19" />
      <View style={styles.screen}>
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.header}>
            <View>
              <Text style={styles.eyebrow}>YOUR PERSONAL AI</Text>
              <Text style={styles.brand}>GOAL <Text style={styles.brandAccent}>JARVIS</Text></Text>
            </View>
            <View style={styles.avatar}><Text style={styles.avatarText}>G</Text></View>
          </View>

          <View style={styles.hero}>
            <Text style={styles.heroLabel}>স্বাগতম</Text>
            <Text style={styles.heroTitle}>আজ কী করতে চান?</Text>
            <Text style={styles.heroText}>আপনার ব্যক্তিগত AI সহকারী, এক জায়গায়।</Text>
            <Pressable style={styles.chatButton} onPress={() => setActiveTab('চ্যাট')}>
              <Text style={styles.chatButtonText}>✦  AI চ্যাট শুরু করুন</Text>
              <Text style={styles.arrow}>→</Text>
            </Pressable>
            <Text style={styles.note}>AI Chat-এর জন্য Termux Hermes bridge চালু করুন</Text>
          </View>

          <View style={styles.sectionHeading}>
            <Text style={styles.sectionTitle}>আপনার টুলস</Text>
            <Text style={styles.sectionHint}>৪টি মডিউল</Text>
          </View>

          <View style={styles.grid}>
            {shortcuts.map((item) => (
              <Pressable
                key={item.title}
                style={styles.toolCard}
                onPress={() => setActiveTab(item.title)}
              >
                <View style={styles.toolTop}>
                  <View style={styles.toolIcon}><Text style={styles.toolIconText}>{item.icon}</Text></View>
                  <Text style={styles.comingSoon}>{item.status}</Text>
                </View>
                <Text style={styles.toolTitle}>{item.title}</Text>
                <Text style={styles.toolSubtitle}>{item.subtitle}</Text>
              </Pressable>
            ))}
          </View>

          <View style={styles.progressCard}>
            <Text style={styles.progressLabel}>PROJECT STATUS</Text>
            <Text style={styles.progressTitle}>Goal Jarvis তৈরি হচ্ছে</Text>
            <Text style={styles.progressText}>প্রথম ধাপ: মোবাইল ড্যাশবোর্ড প্রস্তুত করা। AI Chat screen ও local Hermes Gateway bridge যুক্ত হয়েছে।</Text>
            <View style={styles.progressTrack}><View style={styles.progressFill} /></View>
            <Text style={styles.progressFoot}>ধাপে ধাপে নতুন ফিচার যোগ হবে</Text>
          </View>
        </ScrollView>

        <View style={[styles.chatOverlay, { display: activeTab === 'চ্যাট' ? 'flex' : 'none' }]}><GoalChat /></View>

        <View style={styles.bottomBar}>
          {['হোম', 'চ্যাট', 'প্রোফাইল'].map((tab) => (
            <Pressable key={tab} style={styles.tab} onPress={() => setActiveTab(tab)}>
              <Text style={[styles.tabText, activeTab === tab && styles.tabActive]}>{tab}</Text>
            </Pressable>
          ))}
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#080D19' },
  screen: { flex: 1, backgroundColor: '#080D19' },
  content: { padding: 22, paddingBottom: 28 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28 },
  eyebrow: { color: '#8290AA', fontSize: 10, letterSpacing: 2.2, fontWeight: '700' },
  brand: { color: '#F4F7FC', fontSize: 23, fontWeight: '900', letterSpacing: 1.5, marginTop: 4 },
  brandAccent: { color: '#63E6BE' },
  avatar: { width: 42, height: 42, borderRadius: 14, backgroundColor: '#17263A', borderWidth: 1, borderColor: '#2A405A', alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: '#63E6BE', fontSize: 18, fontWeight: '800' },
  hero: { backgroundColor: '#13243A', borderRadius: 24, padding: 22, borderWidth: 1, borderColor: '#29435C', marginBottom: 28 },
  heroLabel: { color: '#63E6BE', fontSize: 13, fontWeight: '700', marginBottom: 8 },
  heroTitle: { color: '#FFFFFF', fontSize: 27, fontWeight: '800' },
  heroText: { color: '#B7C5D8', fontSize: 14, marginTop: 8, marginBottom: 20 },
  chatButton: { backgroundColor: '#63E6BE', borderRadius: 14, paddingVertical: 14, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  chatButtonText: { color: '#082019', fontSize: 15, fontWeight: '800' },
  arrow: { color: '#082019', fontSize: 22, fontWeight: '700' },
  note: { color: '#8EA0B8', fontSize: 11, marginTop: 12 },
  sectionHeading: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  sectionTitle: { color: '#F4F7FC', fontSize: 18, fontWeight: '800' },
  sectionHint: { color: '#8290AA', fontSize: 12 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 12, marginBottom: 24 },
  toolCard: { width: '48.3%', minHeight: 142, backgroundColor: '#111B2B', borderRadius: 18, padding: 14, borderWidth: 1, borderColor: '#24344A' },
  toolTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
  toolIcon: { width: 34, height: 34, borderRadius: 11, backgroundColor: '#1C3442', alignItems: 'center', justifyContent: 'center' },
  toolIconText: { color: '#63E6BE', fontSize: 17, fontWeight: '800' },
  comingSoon: { color: '#A8B5C8', fontSize: 9, backgroundColor: '#202D40', paddingHorizontal: 7, paddingVertical: 4, borderRadius: 8 },
  toolTitle: { color: '#F4F7FC', fontSize: 14, fontWeight: '800', marginBottom: 6 },
  toolSubtitle: { color: '#98A8BE', fontSize: 11, lineHeight: 16 },
  progressCard: { backgroundColor: '#111B2B', borderRadius: 18, padding: 18, borderWidth: 1, borderColor: '#24344A' },
  progressLabel: { color: '#63E6BE', fontSize: 10, letterSpacing: 1.8, fontWeight: '800' },
  progressTitle: { color: '#F4F7FC', fontSize: 17, fontWeight: '800', marginTop: 8 },
  progressText: { color: '#A8B5C8', fontSize: 12, lineHeight: 18, marginTop: 6 },
  progressTrack: { height: 6, backgroundColor: '#29374A', borderRadius: 6, marginTop: 16, overflow: 'hidden' },
  progressFill: { width: '20%', height: 6, backgroundColor: '#63E6BE', borderRadius: 6 },
  progressFoot: { color: '#8290AA', fontSize: 10, marginTop: 8 },
  chatOverlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 62, zIndex: 10 },
  bottomBar: { height: 62, borderTopWidth: 1, borderTopColor: '#1D2A3D', backgroundColor: '#0D1523', flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center' },
  tab: { paddingHorizontal: 20, paddingVertical: 10 },
  tabText: { color: '#7F8DA3', fontSize: 12, fontWeight: '600' },
  tabActive: { color: '#63E6BE', fontWeight: '900' },
});
