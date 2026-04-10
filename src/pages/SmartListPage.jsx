import { useState } from 'react';
import SmartList from '../components/SmartList';
import ThreadView from '../components/ThreadView';
import AIPanel from '../components/AIPanel';

export default function SmartListPage({ type }) {
  const [selectedContact, setSelectedContact] = useState(null);
  const [focusMode, setFocusMode] = useState(false);

  if (selectedContact) {
    return (
      <>
        <ThreadView
          contact={selectedContact}
          onBack={() => setSelectedContact(null)}
          onFocusMode={() => setFocusMode(!focusMode)}
          isFocusMode={focusMode}
        />
        {!focusMode && <AIPanel contact={selectedContact} />}
      </>
    );
  }

  return (
    <>
      <SmartList type={type} onSelectContact={setSelectedContact} />
      <AIPanel contact={null} />
    </>
  );
}
