import React, { useEffect, useState } from "react";
import {
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Card } from "../components/Card";
import { createNote, deleteNote, getNotes, updateNote } from "../services/api";
import { Note } from "../types";

export default function NotesScreen() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState(false);

  useEffect(() => {
    loadNotes();
  }, []);

  const parseNotes = (data: any[]): Note[] =>
    data.map((note) => ({
      id: note.id.toString(),
      title: note.title,
      description: note.content,
      createdAt: note.createdAt ? new Date(note.createdAt) : new Date(),
      updatedAt: note.updatedAt ? new Date(note.updatedAt) : new Date(),
    }));

  const loadNotes = async () => {
    try {
      const data = await getNotes();
      setNotes(data ? parseNotes(data) : []);
    } catch (error) {
      console.error("Error loading notes:", error);
    }
  };

  const handleAddNote = async () => {
    if (!title.trim() || !description.trim()) return;

    try {
      if (editingId) {
        await updateNote(editingId, title.trim(), description.trim());
        setEditingId(null);
      } else {
        await createNote(title.trim(), description.trim());
      }
      setTitle("");
      setDescription("");
      setIsAdding(false);
      loadNotes();
    } catch (error) {
      console.error("Error saving note:", error);
    }
  };

  const deleteNoteItem = (id: string) => {
    Alert.alert("Delete Note", "Are you sure you want to delete this note?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await deleteNote(id);
            loadNotes();
          } catch (error) {
            console.error("Error deleting note:", error);
          }
        },
      },
    ]);
  };

  const editNote = (note: Note) => {
    setTitle(note.title);
    setDescription(note.description);
    setEditingId(note.id);
    setIsAdding(true);
  };

  const cancelEdit = () => {
    setTitle("");
    setDescription("");
    setEditingId(null);
    setIsAdding(false);
  };

  const renderNote = ({ item }: { item: Note }) => (
    <Card style={styles.noteCard}>
      <View style={styles.noteHeader}>
        <Text style={styles.noteTitle}>{item.title}</Text>
        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => deleteNoteItem(item.id)}
        >
          <Ionicons name="trash" size={20} color="#e74c3c" />
        </TouchableOpacity>
      </View>

      <Text style={styles.noteDescription} numberOfLines={3}>
        {item.description}
      </Text>

      <View style={styles.noteFooter}>
        <Text style={styles.noteDate}>{item.updatedAt.toLocaleDateString()}</Text>
        <TouchableOpacity style={styles.editButton} onPress={() => editNote(item)}>
          <Ionicons name="pencil" size={16} color="#4f46e5" />
          <Text style={styles.editText}>Edit</Text>
        </TouchableOpacity>
      </View>
    </Card>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Notes</Text>
        <TouchableOpacity style={styles.addButton} onPress={() => setIsAdding(!isAdding)}>
          <Ionicons name={isAdding ? "close" : "add"} size={24} color="#4f46e5" />
        </TouchableOpacity>
      </View>

      {isAdding && (
        <Card style={styles.inputCard}>
          <TextInput
            placeholder="Note title..."
            value={title}
            onChangeText={setTitle}
            style={styles.titleInput}
            maxLength={50}
          />
          <TextInput
            placeholder="Note description..."
            value={description}
            onChangeText={setDescription}
            style={styles.descriptionInput}
            multiline
            textAlignVertical="top"
            maxLength={500}
          />
          <View style={styles.inputButtons}>
            <TouchableOpacity style={styles.cancelButton} onPress={cancelEdit}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.saveButton} onPress={handleAddNote}>
              <Text style={styles.saveText}>{editingId ? "Update" : "Save"}</Text>
            </TouchableOpacity>
          </View>
        </Card>
      )}

      <FlatList
        data={notes.sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime())}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        renderItem={renderNote}
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="document-text" size={48} color="#ccc" />
            <Text style={styles.emptyText}>No notes yet. Tap the + button to add your first note!</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f9fafb",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 20,
    paddingBottom: 10,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#333",
  },
  addButton: {
    padding: 8,
  },
  inputCard: {
    marginHorizontal: 20,
    marginBottom: 20,
  },
  titleInput: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
    padding: 12,
    marginBottom: 10,
    fontSize: 16,
    fontWeight: "600",
  },
  descriptionInput: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
    padding: 12,
    height: 100,
    fontSize: 14,
  },
  inputButtons: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginTop: 10,
  },
  cancelButton: {
    padding: 10,
    marginRight: 10,
  },
  cancelText: {
    color: "#666",
    fontSize: 16,
  },
  saveButton: {
    backgroundColor: "#4f46e5",
    padding: 10,
    borderRadius: 8,
  },
  saveText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
  },
  listContainer: {
    padding: 20,
    paddingTop: 0,
  },
  noteCard: {
    marginBottom: 15,
  },
  noteHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 8,
  },
  noteTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    flex: 1,
    marginRight: 10,
  },
  deleteButton: {
    padding: 5,
  },
  noteDescription: {
    fontSize: 14,
    color: "#666",
    lineHeight: 20,
    marginBottom: 10,
  },
  noteFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  noteDate: {
    fontSize: 12,
    color: "#999",
  },
  editButton: {
    flexDirection: "row",
    alignItems: "center",
    padding: 5,
  },
  editText: {
    fontSize: 14,
    color: "#4f46e5",
    marginLeft: 5,
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 50,
  },
  emptyText: {
    marginTop: 10,
    color: "#999",
    fontSize: 16,
    textAlign: "center",
  },
});
