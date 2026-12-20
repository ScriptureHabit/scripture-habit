import { FormEvent } from 'react';
import MessageInput from './message-input';
import { useMessageInput } from '../hooks/interaction/use-message-input';
import { 
    useChatMessageActions, 
    useChatUIActions 
} from '../hooks/use-chat-context';
import { useChatStore } from '../../../store/use-chat-store';
import { useModalStore } from '../../../store/use-modal-store';

const GroupChatFooter = () => {
    const { handleSendMessage } = useChatMessageActions();
    const { 
        t, tArray, scrollToBottom, onInputFocusChange, 
        containerRef, textareaRef 
    } = useChatUIActions();
    
    // Zustand States
    const { 
        replyTo, setReplyTo,
        editingMessage, showDeleteMessageModal, showUnityModal, showInviteModal, showReportModal
    } = useChatStore();
    const { activeModal } = useModalStore();

    const isAnyModalOpen = activeModal !== null || showDeleteMessageModal || !!editingMessage || showUnityModal || showInviteModal || showReportModal;

    const { 
        newMessage, setNewMessage, inputPlaceholder, onSendMessage, handleKeyDown 
    } = useMessageInput(
        t, 
        tArray, 
        handleSendMessage, 
        scrollToBottom
    );

    return (
        <>
        <MessageInput
            handleSendMessage={(e: FormEvent) => onSendMessage(e)}
            isAnyModalOpen={isAnyModalOpen}
            replyTo={replyTo}
            setReplyTo={setReplyTo}
            t={t}
            textareaRef={textareaRef}
            newMessage={newMessage}
            setNewMessage={setNewMessage}
            handleKeyDown={handleKeyDown}
            onInputFocusChange={onInputFocusChange}
            containerRef={containerRef}
            inputPlaceholder={inputPlaceholder}
        />
        </>
    );
};

export default GroupChatFooter;

