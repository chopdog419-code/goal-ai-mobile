import React, { useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  ActivityIndicator, KeyboardAvoidingView, Linking, Platform, Pressable, ScrollView,
  StyleSheet, Text, TextInput, View,
} from 'react-native';

const API_URL = 'http://127.0.0.1:8765';
const palette = {
  bg: '#08111F', panel: '#111E30', panel2: '#172840', line: '#263B56',
  text: '#F4F7FC', muted: '#9AACC3', blue: '#75A7FF', mint: '#5DD6B0',
  purple: '#B69CFF', orange: '#FFBE78', red: '#FF9B9B',
};

type TopicGroup = { title: string; icon: string; description: string; topics: string[] };
const topicGroups: TopicGroup[] = [
  { title: 'Data Structures & Algorithms', icon: '⌘', description: 'Problem solving, complexity and coding interviews', topics: [
    'Big-O time and space complexity','Arrays and dynamic arrays','Strings and string manipulation','Hash tables and hash maps','Sets and frequency counting','Two-pointer technique','Sliding-window technique','Prefix sums and difference arrays','Linked lists','Stacks and monotonic stacks','Queues and deques','Binary trees and tree traversals','Binary search trees','Heaps and priority queues','Graphs and graph representations','Breadth-first search (BFS)','Depth-first search (DFS)','Sorting and searching algorithms','Recursion and backtracking','Dynamic programming and greedy algorithms',
  ]},
  { title: 'System Design', icon: '▦', description: 'Design reliable, scalable software systems', topics: [
    'Functional and non-functional requirements','Capacity estimation','Latency, throughput and availability','Horizontal and vertical scaling','Load balancing','Caching strategies','Database selection and data modeling','Database indexing','Replication and read replicas','Sharding and partitioning','Consistency models and CAP theorem','Transactions and distributed transactions','Message queues and event-driven architecture','Rate limiting and throttling','API gateways and service discovery','CDNs and edge delivery','Fault tolerance and circuit breakers','Logs, metrics and traces','High availability and disaster recovery','Designing a URL shortener, feed or chat system',
  ]},
  { title: 'SQL & Databases', icon: '▤', description: 'Store, query and protect application data', topics: [
    'Relational database fundamentals','Tables, rows, columns and data types','Primary keys and foreign keys','Constraints and referential integrity','SELECT, WHERE and ORDER BY','INSERT, UPDATE and DELETE','SQL joins','GROUP BY and aggregate functions','HAVING and subqueries','Common table expressions (CTEs)','Window functions','Indexes and index trade-offs','Query plans and EXPLAIN','Database normalization','Transactions and ACID properties','Isolation levels and locking','Deadlocks and concurrency control','Views and materialized views','Backups, restore and migrations','NoSQL models and when to use them',
  ]},
  { title: 'APIs & Backend Engineering', icon: '⇄', description: 'Build secure APIs and backend services', topics: [
    'Client-server architecture and HTTP','HTTP methods, status codes and headers','REST API principles','JSON serialization and validation','API versioning and compatibility','Authentication: sessions and tokens','Authorization: roles and permissions','OAuth 2.0 and OpenID Connect','API keys and secure secret handling','Pagination, filtering and sorting','Input validation and error handling','Idempotency and safe retries','Rate limiting and quotas','File uploads and downloads','Webhooks and signature verification','WebSockets and real-time communication','OpenAPI documentation','API unit and integration testing','Logging, tracing and monitoring','Backend security: injection, CORS and CSRF',
  ]},
  { title: 'Microservices & Distributed Systems', icon: '◈', description: 'Coordinate services and distributed workloads', topics: [
    'Monoliths versus microservices','Service boundaries and domain-driven design','Bounded contexts and domain modeling','Synchronous versus asynchronous communication','Service-to-service authentication','API gateway patterns','Service discovery and configuration','Message brokers and pub/sub','Event-driven architecture','Event schemas and schema evolution','Saga pattern and distributed workflows','Outbox and inbox patterns','Eventual consistency','Distributed locks and coordination','Idempotent consumers and deduplication','Retries, timeouts and circuit breakers','Bulkheads and backpressure','Containerization with Docker','Kubernetes orchestration concepts','Distributed tracing and production operations',
  ]},
  { title: 'Computer Networks', icon: '⌁', description: 'Understand how devices and services communicate', topics: [
    'OSI and TCP/IP models','Ethernet, MAC addresses and switching','IPv4 and IPv6 addressing','Subnet masks and CIDR','ARP and neighbor discovery','DNS resolution','DHCP and address assignment','TCP connection lifecycle','UDP and transport trade-offs','Ports and sockets','HTTP/1.1, HTTP/2 and HTTP/3','TLS and HTTPS','Routing and default gateways','NAT and port forwarding','Firewalls and network security groups','Proxies and reverse proxies','VPN fundamentals','WebSockets and persistent connections','Packet capture and troubleshooting','Network latency and performance testing',
  ]},
  { title: 'Linux & Operating Systems', icon: '▣', description: 'Operate servers, terminals and development environments', topics: [
    'Linux filesystem hierarchy','Terminal navigation and core commands','Files, permissions and ownership','Users, groups and sudo','Processes, signals and job control','Services and systemd','Package managers and software installation','Environment variables and shell configuration','Bash scripting fundamentals','Text processing: grep, sed, awk and find','SSH keys and secure remote access','Networking commands: ip, ss, curl and dig','Logs and journalctl','Disk, memory and CPU monitoring','Filesystems, mounts and storage','Scheduling with cron and timers','Process troubleshooting and resource limits','Containers and namespaces fundamentals','Linux security, updates and hardening','Backups, recovery and server maintenance',
  ]},
];

type SavedBooking = { id: string; name: string; phone: string; date: string; time: string; note: string; createdAt: string };
type SavedTicket = { id: string; name: string; contact: string; topic: string; message: string; createdAt: string };

function Panel({ children }: { children: React.ReactNode }) {
  return <View style={styles.panel}>{children}</View>;
}
function Field({ label, value, onChangeText, placeholder, multiline = false, keyboardType = 'default' }: {
  label: string; value: string; onChangeText: (v: string) => void; placeholder: string;
  multiline?: boolean; keyboardType?: 'default' | 'phone-pad' | 'email-address';
}) {
  return <View style={styles.fieldWrap}>
    <Text style={styles.label}>{label}</Text>
    <TextInput value={value} onChangeText={onChangeText} placeholder={placeholder}
      placeholderTextColor="#71849D" multiline={multiline} keyboardType={keyboardType}
      style={[styles.input, multiline && styles.multiline]} />
  </View>;
}
function PrimaryButton({ title, onPress, disabled = false }: { title: string; onPress: () => void; disabled?: boolean }) {
  return <Pressable onPress={onPress} disabled={disabled} style={[styles.primary, disabled && styles.disabled]}>
    <Text style={styles.primaryText}>{title}</Text>
  </Pressable>;
}
function PageIntro({ title, subtitle }: { title: string; subtitle: string }) {
  return <View style={styles.intro}><Text style={styles.pageTitle}>{title}</Text><Text style={styles.pageSub}>{subtitle}</Text></View>;
}

export function LearningScreen({ onAsk }: { onAsk: (prompt: string) => void }) {
  const [query, setQuery] = useState('');
  const [expanded, setExpanded] = useState<string | null>(null);
  const filtered = useMemo(() => {
    const term = query.toLowerCase().trim();
    return topicGroups.map(group => ({
      ...group,
      topics: !term || group.title.toLowerCase().includes(term)
        ? group.topics
        : group.topics.filter(topic => topic.toLowerCase().includes(term)),
    })).filter(group => group.topics.length > 0);
  }, [query]);
  const total = topicGroups.reduce((sum, group) => sum + group.topics.length, 0);
  return <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">
    <PageIntro title="Learning Hub" subtitle="একটি structured roadmap ধরে শিখুন, অনুশীলন করুন এবং অগ্রগতি রাখুন।" />
    <View style={styles.learningHero}><Text style={styles.heroEyebrow}>GOAL AI KNOWLEDGE BASE</Text><Text style={styles.heroNumber}>{total}</Text><Text style={styles.heroCopy}>curated software engineering topics across 7 learning paths</Text></View>
    <Field label="Search topics" value={query} onChangeText={setQuery} placeholder="Search algorithms, APIs, SQL..." />
    {filtered.map(group => <Panel key={group.title}>
      <Pressable style={styles.groupHead} onPress={() => setExpanded(expanded === group.title ? null : group.title)}>
        <View style={styles.groupIcon}><Text style={styles.groupIconText}>{group.icon}</Text></View>
        <View style={{ flex: 1 }}><Text style={styles.cardTitle}>{group.title}</Text><Text style={styles.smallMuted}>{group.description}</Text><Text style={styles.topicCount}>{group.topics.length} topics</Text></View>
        <Text style={styles.chevron}>{expanded === group.title ? '−' : '+'}</Text>
      </Pressable>
      {expanded === group.title && group.topics.map((topic, index) => <Pressable key={topic} style={styles.topicRow} onPress={() => onAsk('Teach me this software engineering topic: ' + topic + '. Give a definition, why it matters, a practical example, common mistakes, and a short exercise. Track this as a learning session.')}>
        <Text style={styles.topicIndex}>{String(index + 1).padStart(2, '0')}</Text><Text style={styles.topicText}>{topic}</Text><Text style={styles.topicArrow}>↗</Text>
      </Pressable>)}
      {expanded === group.title && <Text style={styles.hint}>টপিকে চাপ দিলে Goal Jarvis-এর সঙ্গে শেখা শুরু হবে।</Text>}
    </Panel>)}
    <Text style={styles.footnote}>এই তালিকাটি learning roadmap। কোনো topic-কে mastered বলা হবে না—শেখা ও verified practice-এর পরই progress update হবে।</Text>
  </ScrollView>;
}

export function BookingScreen() {
  const DEFAULT_CALCOM_URL = 'https://cal.com/5-goal-aw8syo';
  const [bookingUrl, setBookingUrl] = useState(DEFAULT_CALCOM_URL);
  const [savedUrl, setSavedUrl] = useState(DEFAULT_CALCOM_URL);
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem('goal-ai-calcom-url-v1')
      .then(async value => {
        const initialUrl = value || DEFAULT_CALCOM_URL;
        setBookingUrl(initialUrl);
        setSavedUrl(initialUrl);
        if (!value) await AsyncStorage.setItem('goal-ai-calcom-url-v1', DEFAULT_CALCOM_URL);
      })
      .catch(() => setNotice('Booking settings could not be loaded.'));
  }, []);

  function validCalUrl(value: string) {
    try {
      const url = new URL(value.trim());
      return url.protocol === 'https:' && (url.hostname === 'cal.com' || url.hostname.endsWith('.cal.com'));
    } catch { return false; }
  }

  async function saveBookingUrl() {
    const value = bookingUrl.trim();
    if (!validCalUrl(value)) {
      setNotice('আপনার Cal.com booking link দিন। উদাহরণ: https://cal.com/yourname/intro');
      return;
    }
    try {
      await AsyncStorage.setItem('goal-ai-calcom-url-v1', value);
      setSavedUrl(value);
      setNotice('Cal.com booking link এই ডিভাইসে সেভ হয়েছে।');
    } catch { setNotice('Booking link save হয়নি। আবার চেষ্টা করুন।'); }
  }

  async function openCalcomSetup() {
    try { await Linking.openURL('https://cal.com/signup'); }
    catch { setNotice('Cal.com খুলতে পারিনি। ব্রাউজারে https://cal.com/signup খুলুন।'); }
  }

  async function openBookingPage() {
    if (!validCalUrl(savedUrl)) {
      setNotice('আগে আপনার Cal.com booking link save করুন।');
      return;
    }
    setBusy(true); setNotice('');
    try { await Linking.openURL(savedUrl); }
    catch { setNotice('Booking page খোলা যায়নি। link পরীক্ষা করুন।'); }
    finally { setBusy(false); }
  }

  return <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">
    <PageIntro title="Appointment Booking" subtitle="Cal.com দিয়ে সময় বেছে appointment বুক করুন। Bangladesh time সহ visitor-এর timezone অনুযায়ী সময় দেখাবে।" />
    <Panel>
      <Text style={styles.cardTitle}>১. Cal.com account তৈরি করুন</Text>
      <Text style={styles.bodyText}>Cal.com-এ free individual account খুলে নিজের availability সেট করুন, একটি event তৈরি করুন (যেমন ১৫ বা ৩০ মিনিটের consultation), এবং Google Calendar বা অন্য calendar সংযুক্ত করুন। এতে unavailable সময় এড়িয়ে booking নেওয়া যাবে।</Text>
      <PrimaryButton title="Create free Cal.com account" onPress={openCalcomSetup} />
      <Text style={styles.footnote}>Cal.com Individual plan free; একটি ব্যক্তিগত host-এর জন্য শুরুতে paid team plan প্রয়োজন নেই।</Text>
    </Panel>
    <Panel>
      <Text style={styles.cardTitle}>২. আপনার booking link যুক্ত করুন</Text>
      <Field label="Cal.com booking page URL" value={bookingUrl} onChangeText={setBookingUrl} placeholder="https://cal.com/yourname/intro" keyboardType="default" />
      <PrimaryButton title="Save booking link" onPress={saveBookingUrl} />
      {!!savedUrl && <Text style={styles.smallMuted}>Saved: {savedUrl}</Text>}
      {!!notice && <Text style={styles.notice}>{notice}</Text>}
    </Panel>
    <Panel>
      <Text style={styles.cardTitle}>৩. Appointment বুক করুন</Text>
      <Text style={styles.bodyText}>Booking page খুলে visitor নাম, email এবং available date/time দিয়ে booking complete করতে পারবে। Confirmation ও calendar sync Cal.com handle করবে।</Text>
      <PrimaryButton title={busy ? 'Opening…' : 'Open appointment booking'} onPress={openBookingPage} disabled={busy || !savedUrl} />
      <Text style={styles.footnote}>শুধু Cal.com-এর confirmation page বা confirmation email পাওয়ার পর booking confirmed ধরা হবে। এই অ্যাপ এখনো booking link-টি visitor-এর browser-এ খোলে; Cal.com API credentials যুক্ত না হওয়া পর্যন্ত booking data সরাসরি Goal AI backend-এ sync হয় না।</Text>
    </Panel>
  </ScrollView>;
}

export function SupportScreen() {
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [topic, setTopic] = useState('App support');
  const [message, setMessage] = useState('');
  const [tickets, setTickets] = useState<SavedTicket[]>([]);
  const [notice, setNotice] = useState('');
  useEffect(() => { AsyncStorage.getItem('goal-ai-support-v1').then(raw => { if (raw) setTickets(JSON.parse(raw)); }).catch(() => setNotice('Support history could not be loaded.')); }, []);
  async function submit() {
    if (!name.trim() || !contact.trim() || !message.trim()) { setNotice('নাম, যোগাযোগের তথ্য ও সমস্যার বিবরণ দিন।'); return; }
    const ticket: SavedTicket = { id: String(Date.now()), name: name.trim(), contact: contact.trim(), topic, message: message.trim(), createdAt: new Date().toISOString() };
    const next = [ticket, ...tickets];
    try { await AsyncStorage.setItem('goal-ai-support-v1', JSON.stringify(next)); setTickets(next); setName(''); setContact(''); setMessage(''); setNotice('Support note এই ডিভাইসে সেভ হয়েছে। Team-এ পাঠানো হয়নি।'); }
    catch { setNotice('Support note save হয়নি। আবার চেষ্টা করুন।'); }
  }
  return <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">
    <PageIntro title="Human Support" subtitle="সমস্যা বা feedback লিখে রাখুন, পরে support team-এর সঙ্গে share করতে পারবেন।" />
    <Panel><Text style={styles.cardTitle}>Contact support</Text>
      <Field label="Your name" value={name} onChangeText={setName} placeholder="আপনার নাম" />
      <Field label="Email or phone" value={contact} onChangeText={setContact} placeholder="যোগাযোগের তথ্য" />
      <Text style={styles.label}>Request type</Text>
      <View style={styles.chipWrap}>{['App support','Account','Bug report','Feedback'].map(value => <Pressable key={value} onPress={() => setTopic(value)} style={[styles.chip, topic === value && styles.chipActive]}><Text style={[styles.chipText, topic === value && styles.chipTextActive]}>{value}</Text></Pressable>)}</View>
      <Field label="How can we help?" value={message} onChangeText={setMessage} placeholder="সমস্যাটি বিস্তারিত লিখুন..." multiline />
      <PrimaryButton title="Save support request" onPress={submit} />
      {!!notice && <Text style={styles.notice}>{notice}</Text>}
      <Text style={styles.footnote}>এই version-এ request শুধু ডিভাইসে সংরক্ষিত হয়। Support email বা ticketing backend যুক্ত না হওয়া পর্যন্ত কেউ স্বয়ংক্রিয়ভাবে এটি পাবে না।</Text>
    </Panel>
    <Text style={styles.sectionTitle}>My requests ({tickets.length})</Text>
    {tickets.map(ticket => <Panel key={ticket.id}><View style={styles.rowBetween}><Text style={styles.cardTitle}>{ticket.topic}</Text><Text style={styles.pending}>LOCAL</Text></View><Text style={styles.bodyText}>{ticket.message}</Text><Text style={styles.smallMuted}>{ticket.name} • {ticket.contact}</Text></Panel>)}
  </ScrollView>;
}

export function VoiceScreen({ onOpenChat }: { onOpenChat: (prompt: string) => void }) {
  const [draft, setDraft] = useState('');
  const [reply, setReply] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function ask() {
    const message = draft.trim();
    if (!message || busy) return;
    setBusy(true); setError(''); setReply('');
    try {
      const response = await fetch(API_URL + '/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message: 'You are Goal AI Voice Assistant. Answer concisely and naturally in the language used by the user. ' + message }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'AI response failed');
      setReply(data.reply || 'কোনো উত্তর পাওয়া যায়নি।');
    } catch (err) { setError(err instanceof Error ? err.message : 'Backend সংযোগ পাওয়া যাচ্ছে না।'); }
    finally { setBusy(false); }
  }
  return <KeyboardAvoidingView style={styles.voicePage} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
    <PageIntro title="Voice Assistant" subtitle="কথা বলে প্রশ্ন লিখুন এবং Goal Jarvis-এর উত্তর পান।" />
    <View style={styles.voiceOrb}><Text style={styles.voiceOrbIcon}>◖</Text><Text style={styles.voiceOrbTitle}>GOAL VOICE</Text><Text style={styles.smallMuted}>AI assistant • Local Hermes bridge</Text></View>
    <Panel><Text style={styles.cardTitle}>Speak or type your request</Text><Text style={styles.bodyText}>Android keyboard খুলে microphone আইকনে চাপ দিয়ে voice dictation ব্যবহার করতে পারবেন। Dictation text-এ রূপান্তর হলে Send চাপুন।</Text>
      <TextInput value={draft} onChangeText={setDraft} placeholder="মাইক্রোফোনে বলুন বা এখানে লিখুন..." placeholderTextColor="#71849D" multiline style={[styles.input, styles.voiceInput]} />
      <PrimaryButton title={busy ? 'Jarvis is thinking…' : 'Ask Goal Jarvis'} onPress={ask} disabled={busy || !draft.trim()} />
      {busy && <ActivityIndicator color={palette.mint} style={{ marginTop: 14 }} />}
      {!!error && <Text style={styles.error}>{error}</Text>}
      {!!reply && <View style={styles.replyBox}><Text style={styles.label}>GOAL JARVIS</Text><Text style={styles.bodyText}>{reply}</Text></View>}
      <Text style={styles.footnote}>সীমাবদ্ধতা: in-app microphone capture এবং spoken audio reply এখনো যুক্ত হয়নি। বর্তমানে Android keyboard voice typing + AI text response কাজ করে; native voice engine যোগ করতে আলাদা integration লাগবে।</Text>
    </Panel>
    <PrimaryButton title="Open full AI Chat" onPress={() => onOpenChat('আমি Goal Jarvis-এর সঙ্গে কথা বলতে চাই।')} />
  </KeyboardAvoidingView>;
}

export function ResearchScreen({ onOpenChat }: { onOpenChat: (prompt: string) => void }) {
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [sessionId, setSessionId] = useState<string | null>(null);
  async function research() {
    const text = question.trim();
    if (!text || busy) return;
    setBusy(true); setError(''); setAnswer('');
    try {
      const instruction = 'Act as a careful research assistant. Answer the user question in their language. Prefer verifiable facts, distinguish facts from inference, and include source URLs only when you actually have them. Never invent citations or claim live browsing if unavailable. State important uncertainty. Research question: ' + text;
      const response = await fetch(API_URL + '/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message: instruction, sessionId }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Research request failed');
      if (data.sessionId) setSessionId(data.sessionId);
      setAnswer(data.reply || 'কোনো উত্তর পাওয়া যায়নি।');
    } catch (err) { setError(err instanceof Error ? err.message : 'Backend সংযোগ পাওয়া যাচ্ছে না।'); }
    finally { setBusy(false); }
  }
  return <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">
    <PageIntro title="Research Workspace" subtitle="Goal Jarvis-কে research question দিন; যাচাইযোগ্য তথ্য ও source চাইুন।" />
    <Panel><Text style={styles.cardTitle}>New research brief</Text>
      <Field label="What do you want to research?" value={question} onChangeText={setQuestion} placeholder="যেমন: React Native performance best practices..." multiline />
      <PrimaryButton title={busy ? 'Researching…' : 'Start research'} onPress={research} disabled={busy || !question.trim()} />
      {busy && <ActivityIndicator color={palette.mint} style={{ marginTop: 14 }} />}
      {!!error && <Text style={styles.error}>{error}</Text>}
      {!!answer && <View style={styles.replyBox}><Text style={styles.label}>RESEARCH RESULT</Text><Text style={styles.bodyText}>{answer}</Text></View>}
      <Text style={styles.footnote}>Research quality depends on the tools configured in your Hermes runtime. If live search is unavailable, the assistant must say so rather than fabricate sources.</Text>
    </Panel>
    <PrimaryButton title="Continue in AI Chat" onPress={() => onOpenChat('Research this topic carefully, cite only sources you can verify, and disclose any limits: ' + question)} disabled={!question.trim()} />
  </ScrollView>;
}

export function MoreScreen({ onNavigate }: { onNavigate: (tab: string) => void }) {
  const items = [
    ['Learning Hub','140-topic software engineering roadmap','▦','Learning'],
    ['Research Workspace','Ask Goal Jarvis for source-aware research','⌕','Research'],
    ['Voice Assistant','Talk to Goal Jarvis using keyboard voice typing','◖','Voice'],
    ['Appointment Booking','Create and review appointment requests','▣','Booking'],
    ['Human Support','Save an app support request','?','Support'],
    ['Progress','Review your completed tasks','↗','Progress'],
    ['Profile & Settings','App preferences and account details','⚙','Profile'],
  ];
  return <ScrollView contentContainerStyle={styles.page}>
    <PageIntro title="More tools" subtitle="আপনার productivity workspace-এর সব tools এক জায়গায়।" />
    {items.map(([title, description, icon, tab]) => <Pressable key={tab} style={styles.moreItem} onPress={() => onNavigate(tab)}><View style={styles.moreIcon}><Text style={styles.moreIconText}>{icon}</Text></View><View style={{ flex: 1 }}><Text style={styles.cardTitle}>{title}</Text><Text style={styles.smallMuted}>{description}</Text></View><Text style={styles.chevron}>›</Text></Pressable>)}
    <Text style={styles.footnote}>Goal AI • Your goals, learning and daily progress in one place.</Text>
  </ScrollView>;
}

const styles = StyleSheet.create({
  page: { padding: 20, paddingBottom: 34, gap: 12 },
  voicePage: { flex: 1, padding: 20, gap: 14 },
  intro: { marginBottom: 8 },
  pageTitle: { color: palette.text, fontSize: 25, fontWeight: '900' },
  pageSub: { color: palette.muted, fontSize: 12, lineHeight: 19, marginTop: 6 },
  panel: { backgroundColor: palette.panel, borderRadius: 18, padding: 15, borderWidth: 1, borderColor: palette.line, marginBottom: 2 },
  learningHero: { backgroundColor: '#142944', borderColor: '#294667', borderWidth: 1, borderRadius: 20, padding: 18 },
  heroEyebrow: { color: palette.blue, fontSize: 9, fontWeight: '900', letterSpacing: 1.5 },
  heroNumber: { color: palette.text, fontSize: 42, fontWeight: '900', marginTop: 5 },
  heroCopy: { color: '#B3C3D8', fontSize: 11, lineHeight: 17 },
  fieldWrap: { marginTop: 10 },
  label: { color: palette.muted, fontSize: 10, fontWeight: '800', marginBottom: 7 },
  input: { backgroundColor: '#0B1728', borderWidth: 1, borderColor: palette.line, borderRadius: 12, padding: 12, color: palette.text, fontSize: 13 },
  multiline: { minHeight: 86, textAlignVertical: 'top' },
  primary: { backgroundColor: palette.mint, borderRadius: 12, padding: 14, alignItems: 'center', marginTop: 13 },
  primaryText: { color: '#062019', fontSize: 12, fontWeight: '900' },
  disabled: { opacity: 0.45 },
  cardTitle: { color: palette.text, fontSize: 13, fontWeight: '800' },
  smallMuted: { color: palette.muted, fontSize: 10, lineHeight: 15, marginTop: 4 },
  groupHead: { flexDirection: 'row', alignItems: 'center', gap: 11 },
  groupIcon: { width: 38, height: 38, borderRadius: 12, backgroundColor: palette.panel2, alignItems: 'center', justifyContent: 'center' },
  groupIconText: { color: palette.blue, fontSize: 18, fontWeight: '900' },
  topicCount: { color: palette.mint, fontSize: 9, fontWeight: '800', marginTop: 6 },
  chevron: { color: palette.muted, fontSize: 22 },
  topicRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10, borderTopWidth: 1, borderTopColor: palette.line },
  topicIndex: { color: palette.blue, fontSize: 10, fontWeight: '900', width: 22 },
  topicText: { color: '#D6E0ED', fontSize: 11, flex: 1 },
  topicArrow: { color: palette.mint, fontSize: 13 },
  hint: { color: palette.muted, fontSize: 9, marginTop: 8 },
  footnote: { color: '#8192A9', fontSize: 9, lineHeight: 15, marginTop: 10 },
  notice: { color: palette.mint, fontSize: 10, lineHeight: 16, marginTop: 12 },
  sectionTitle: { color: palette.text, fontSize: 15, fontWeight: '900', marginTop: 12 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  pending: { color: palette.orange, fontSize: 8, fontWeight: '900', letterSpacing: 1 },
  bodyText: { color: '#D6E0ED', fontSize: 11, lineHeight: 18, marginTop: 8 },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 7, marginTop: 3 },
  chip: { borderWidth: 1, borderColor: palette.line, borderRadius: 20, paddingHorizontal: 10, paddingVertical: 7 },
  chipActive: { borderColor: palette.blue, backgroundColor: '#1B3150' },
  chipText: { color: palette.muted, fontSize: 9 },
  chipTextActive: { color: palette.blue, fontWeight: '800' },
  voiceOrb: { alignItems: 'center', justifyContent: 'center', backgroundColor: '#142944', borderWidth: 1, borderColor: '#294667', borderRadius: 24, paddingVertical: 24 },
  voiceOrbIcon: { color: palette.mint, fontSize: 44, fontWeight: '900' },
  voiceOrbTitle: { color: palette.text, fontSize: 14, fontWeight: '900', letterSpacing: 2, marginTop: 8 },
  voiceInput: { minHeight: 105, textAlignVertical: 'top', marginTop: 12 },
  replyBox: { backgroundColor: '#142B2A', borderRadius: 13, padding: 13, marginTop: 14 },
  error: { color: palette.red, fontSize: 10, marginTop: 10 },
  moreItem: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: palette.panel, borderRadius: 16, borderWidth: 1, borderColor: palette.line, padding: 14 },
  moreIcon: { width: 38, height: 38, borderRadius: 12, backgroundColor: palette.panel2, alignItems: 'center', justifyContent: 'center' },
  moreIconText: { color: palette.blue, fontSize: 17, fontWeight: '900' },
});
