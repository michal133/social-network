import { useEffect, useState, useRef } from 'react';
import { io } from 'socket.io-client';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function Chat() {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [conversations, setConversations] = useState([]);
  const [selected, setSelected] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const socketRef = useRef(null);

  useEffect(() => {
    api.get('/users').then((res) => setUsers(res.data.filter((u) => u._id !== user._id)));
    api.get('/messages/conversations').then((res) => setConversations(res.data));
  }, [user._id]);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const socket = io('/', { auth: { token } });
    socketRef.current = socket;

    socket.on('new_message', (msg) => {
      const senderId = msg.sender._id?.toString?.() || msg.sender;
      const recipientId = msg.recipient._id?.toString?.() || msg.recipient;
      const otherId = senderId === user._id.toString() ? recipientId : senderId;
      if (selected && otherId === selected) {
        setMessages((prev) => {
          if (prev.some((m) => m._id === msg._id)) return prev;
          return [...prev, msg];
        });
      }
    });

    return () => socket.disconnect();
  }, [user._id, selected]);

  const selectUser = async (u) => {
    setSelected(u._id);
    try {
      const res = await api.get(`/messages/${u._id}`);
      setMessages(res.data);
    } catch {
      setMessages([]);
    }
  };

  const send = (e) => {
    e.preventDefault();
    if (!text.trim() || !selected) return;
    socketRef.current?.emit('send_message', { recipientId: selected, text });
    setText('');
  };

  const chatPartner = users.find((u) => u._id === selected);

  return (
    <div className="container">
      <h1>צ&apos;אט (Socket.io)</h1>
      <div className="chat-layout card">
        <aside>
          <h3>משתמשים</h3>
          {users.map((u) => (
            <button
              key={u._id}
              type="button"
              className="btn btn-secondary"
              style={{ display: 'block', width: '100%', marginBottom: '0.35rem' }}
              onClick={() => selectUser(u)}
            >
              {u.displayName}
            </button>
          ))}
        </aside>
        <main>
          {selected ? (
            <>
              <h3>{chatPartner?.displayName}</h3>
              <div className="chat-messages">
                {messages.map((m) => {
                  const mine = (m.sender._id?.toString?.() || m.sender) === user._id.toString();
                  return (
                    <div
                      key={m._id}
                      className={`message-bubble ${mine ? 'message-mine' : 'message-theirs'}`}
                    >
                      {m.text}
                    </div>
                  );
                })}
              </div>
              <form onSubmit={send}>
                <input value={text} onChange={(e) => setText(e.target.value)} placeholder="הקלד הודעה..." />
                <button type="submit" className="btn btn-primary">שלח</button>
              </form>
            </>
          ) : (
            <p>בחרי משתמש לשיחה</p>
          )}
        </main>
      </div>
    </div>
  );
}
