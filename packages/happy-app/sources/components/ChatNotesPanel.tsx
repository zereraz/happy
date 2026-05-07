import React from 'react';
import { View, TextInput, Pressable, Platform } from 'react-native';
import { Text } from '@/components/StyledText';
import { Ionicons } from '@expo/vector-icons';
import { StyleSheet } from 'react-native-unistyles';

interface Props {
    notes: string;
    onChangeNotes: (text: string) => void;
    onClose: () => void;
}

export function ChatNotesPanel({ notes, onChangeNotes, onClose }: Props) {
    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>Notes</Text>
                <Pressable onPress={onClose} hitSlop={8}>
                    <Ionicons name="close" size={20} color="#999" />
                </Pressable>
            </View>
            <TextInput
                style={styles.editor}
                value={notes}
                onChangeText={onChangeNotes}
                placeholder="Jot down notes for this session..."
                placeholderTextColor="#999"
                multiline
                autoCorrect={false}
                textAlignVertical="top"
            />
        </View>
    );
}

const styles = StyleSheet.create((theme) => ({
    container: {
        width: 300,
        borderLeftWidth: 1,
        borderLeftColor: theme.colors.groupped.separator,
        backgroundColor: theme.colors.groupped.background,
        ...(Platform.OS === 'web' ? { height: '100%' } : { flex: 1 }),
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 12,
        paddingVertical: 10,
        borderBottomWidth: 1,
        borderBottomColor: theme.colors.groupped.separator,
    },
    title: {
        fontSize: 14,
        fontWeight: '600',
        color: theme.colors.groupped.text,
    },
    editor: {
        flex: 1,
        padding: 12,
        fontSize: 14,
        color: theme.colors.groupped.text,
        lineHeight: 20,
    },
}));
