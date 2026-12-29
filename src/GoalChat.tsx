import { useEffect, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { ComponentRef } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

type ChatMessage = { id: string; role: 'user' | 'assistant'; text: string };

const API_URL = 'http://127.0.0.1:8765';

export default function GoalChat({ initialPrompt = '', onPromptConsumed }: { initialPrompt?: string; onPromptConsumed?: () => void }) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: 'welcome', role: 'assistant', text: 'হ্যালো! আমি Goal Jarvis। কী নিয়ে কাজ করতে চান?' },
  ]);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [historyReady, setHistoryReady] = useState(false);
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);

  useEffect(() => { if (initialPrompt) { setDraft(initialPrompt); onPromptConsumed?.(); } }, [initialPrompt, onPromptConsumed]);

  useEffect(() => {
    AsyncStorage.getItem('goal-ai-chat-v1')
      .then(raw => {
        if (!raw) return;
        const saved = JSON.parse(raw);
        if (Array.isArray(saved.messages)) setMessages(saved.messages);
        if (typeof saved.sessionId === 'string') setSessionId(saved.sessionId);
      })
      .catch(error => console.warn('Could not load chat history:', error))
      .finally(() => setHistoryReady(true));
  }, []);

  useEffect(() => {
    if (!historyReady) return;
    AsyncStorage.setItem('goal-ai-chat-v1', JSON.stringify({ messages, sessionId }))
      .catch(error => console.warn('Could not save chat history:', error));
  }, [messages, sessionId, historyReady]);

  useEffect(() => {
    fetch(`${API_URL}/health`)
      .then((response) => {
        if (!response.ok) throw new Error('Backend unavailable');
        return response.json();
      })
      .then((data) => setError(data.backend === 'ready' ? '' : 'Backend এখনো প্রস্তুত নয়।'))
      .catch(() => setError('Backend পাওয়া যাচ্ছে না। Termux-এ Goal backend চালু করুন।'));
  }, []);

  async function sendMessage() {
    const text = draft.trim();
    if (!text || busy) return;
    const userMessage: ChatMessage = { id: `u-${Date.now()}`, role: 'user', text };
    setMessages((current) => [...current, userMessage]);
    setDraft('');
    setBusy(true);
    setError('');
    try {
      const response = await fetch(`${API_URL}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, sessionId }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'AI উত্তর দিতে পারেনি।');
      if (data.sessionId) setSessionId(data.sessionId);
      setMessages((current) => [...current, {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: data.reply || 'কোনো উত্তর পাওয়া যায়নি।',
      }]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'সংযোগে সমস্যা হয়েছে।');
    } finally {
      setBusy(false);
      setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);
    }
  }

  return (
    <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <View style={styles.header}>
        <View>
          <Text style={styles.kicker}>GOAL JARVIS</Text>
          <Text style={styles.heading}>AI Chat</Text>
        </View>
        <View style={styles.online}><View style={styles.dot} /><Text style={styles.onlineText}>LOCAL BRIDGE</Text></View>
      </View>
      {!!error && <Text style={styles.error}>{error}</Text>}
      <ScrollView
        ref={scrollRef}
        style={styles.messages}
        contentContainerStyle={styles.messageContent}
        onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: true })}
      >
        {messages.map((item) => (
          <View key={item.id} style={[styles.bubble, item.role === 'user' ? styles.userBubble : styles.aiBubble]}>
            <Text style={styles.role}>{item.role === 'user' ? 'আপনি' : 'GOAL JARVIS'}</Text>
            <Text style={styles.messageText}>{item.text}</Text>
          </View>
        ))}
        {busy && <View style={[styles.bubble, styles.aiBubble, styles.loading]}><ActivityIndicator color="#63E6BE" /><Text style={styles.muted}>Hermes ভাবছে…</Text></View>}
      </ScrollView>
      <View style={styles.composer}>
        <TextInput
          value={draft}
          onChangeText={setDraft}
          placeholder="আপনার প্রশ্ন লিখুন..."
          placeholderTextColor="#8290AA"
          multiline
          editable={!busy}
          style={styles.input}
        />
        <Pressable onPress={sendMessage} disabled={busy || !draft.trim()} style={[styles.send, (busy || !draft.trim()) && styles.sendDisabled]}>
          <Text style={styles.sendText}>➤</Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#080D19', paddingHorizontal: 16, paddingTop: 12 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingBottom: 14, borderBottomWidth: 1, borderBottomColor: '#1D2A3D' },
  kicker: { color: '#63E6BE', fontSize: 9, fontWeight: '800', letterSpacing: 2 },
  heading: { color: '#F4F7FC', fontSize: 22, fontWeight: '900', marginTop: 3 },
  online: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#142B2A', paddingHorizontal: 10, paddingVertical: 7, borderRadius: 20 },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: '#63E6BE' },
  onlineText: { color: '#63E6BE', fontSize: 9, fontWeight: '800', letterSpacing: 1 },
  error: { color: '#FFB4A9', backgroundColor: '#321D25', padding: 10, borderRadius: 10, marginTop: 10, fontSize: 11 },
  messages: { flex: 1 },
  messageContent: { paddingVertical: 16, gap: 12 },
  bubble: { maxWidth: '88%', padding: 13, borderRadius: 16 },
  userBubble: { alignSelf: 'flex-end', backgroundColor: '#183A3A', borderBottomRightRadius: 5 },
  aiBubble: { alignSelf: 'flex-start', backgroundColor: '#111B2B', borderWidth: 1, borderColor: '#24344A', borderBottomLeftRadius: 5 },
  role: { color: '#63E6BE', fontSize: 9, fontWeight: '900', letterSpacing: 1, marginBottom: 6 },
  messageText: { color: '#F4F7FC', fontSize: 14, lineHeight: 21 },
  loading: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  muted: { color: '#A8B5C8', fontSize: 12 },
  composer: { flexDirection: 'row', alignItems: 'flex-end', gap: 9, paddingVertical: 12, borderTopWidth: 1, borderTopColor: '#1D2A3D' },
  input: { flex: 1, minHeight: 46, maxHeight: 110, backgroundColor: '#111B2B', color: '#F4F7FC', borderRadius: 14, paddingHorizontal: 14, paddingVertical: 11, borderWidth: 1, borderColor: '#2A405A', fontSize: 14 },
  send: { width: 46, height: 46, borderRadius: 14, backgroundColor: '#63E6BE', alignItems: 'center', justifyContent: 'center' },
  sendDisabled: { opacity: 0.45 },
  sendText: { color: '#082019', fontSize: 20, fontWeight: '900' },
});
