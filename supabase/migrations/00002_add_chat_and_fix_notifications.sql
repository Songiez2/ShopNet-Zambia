
-- Chat conversations table
CREATE TABLE IF NOT EXISTS chat_conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  buyer_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  shop_id UUID NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
  last_message TEXT,
  last_message_at TIMESTAMPTZ DEFAULT now(),
  buyer_unread INT DEFAULT 0,
  seller_unread INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(buyer_id, shop_id)
);

-- Chat messages table
CREATE TABLE IF NOT EXISTS chat_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID NOT NULL REFERENCES chat_conversations(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  body TEXT NOT NULL,
  is_read BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_chat_messages_conversation ON chat_messages(conversation_id, created_at);
CREATE INDEX IF NOT EXISTS idx_chat_conversations_buyer ON chat_conversations(buyer_id, last_message_at DESC);
CREATE INDEX IF NOT EXISTS idx_chat_conversations_shop ON chat_conversations(shop_id, last_message_at DESC);

-- RLS policies
ALTER TABLE chat_conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_messages ENABLE ROW LEVEL SECURITY;

-- Conversations: buyer or shop owner can view
CREATE POLICY "conversation_select" ON chat_conversations
  FOR SELECT USING (
    auth.uid() = buyer_id OR
    auth.uid() IN (SELECT owner_id FROM shops WHERE id = shop_id)
  );

CREATE POLICY "conversation_insert" ON chat_conversations
  FOR INSERT WITH CHECK (auth.uid() = buyer_id);

CREATE POLICY "conversation_update" ON chat_conversations
  FOR UPDATE USING (
    auth.uid() = buyer_id OR
    auth.uid() IN (SELECT owner_id FROM shops WHERE id = shop_id)
  );

-- Messages: participants can view and insert
CREATE POLICY "message_select" ON chat_messages
  FOR SELECT USING (
    conversation_id IN (
      SELECT id FROM chat_conversations
      WHERE buyer_id = auth.uid()
         OR shop_id IN (SELECT id FROM shops WHERE owner_id = auth.uid())
    )
  );

CREATE POLICY "message_insert" ON chat_messages
  FOR INSERT WITH CHECK (
    auth.uid() = sender_id AND
    conversation_id IN (
      SELECT id FROM chat_conversations
      WHERE buyer_id = auth.uid()
         OR shop_id IN (SELECT id FROM shops WHERE owner_id = auth.uid())
    )
  );

CREATE POLICY "message_update" ON chat_messages
  FOR UPDATE USING (
    conversation_id IN (
      SELECT id FROM chat_conversations
      WHERE buyer_id = auth.uid()
         OR shop_id IN (SELECT id FROM shops WHERE owner_id = auth.uid())
    )
  );

-- Enable realtime for chat
ALTER PUBLICATION supabase_realtime ADD TABLE chat_messages;
ALTER PUBLICATION supabase_realtime ADD TABLE chat_conversations;
