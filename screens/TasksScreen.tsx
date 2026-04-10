import React, { useEffect, useState } from "react";
import {
  Alert,
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { createTask, deleteTask as removeTask, getTasks, updateTask } from "../services/api";

interface Task {
  id: string;
  title: string;
  completed: boolean;
}

export default function TasksScreen() {
  const [task, setTask] = useState("");
  const [tasks, setTasks] = useState<Task[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);

  useEffect(() => {
    loadTasks();
  }, []);

  const loadTasks = async () => {
    try {
      const data = await getTasks();
      setTasks(data || []);
    } catch (error) {
      console.error("Error loading tasks:", error);
    }
  };

  const handleAddTask = async () => {
    if (!task.trim()) return;

    try {
      if (editingId) {
        const existing = tasks.find((t) => t.id === editingId);
        await updateTask(editingId, {
          title: task.trim(),
          completed: existing?.completed,
        });
        setEditingId(null);
      } else {
        await createTask(task.trim());
      }
      setTask("");
      loadTasks();
    } catch (error) {
      console.error("Error saving task:", error);
    }
  };

  const toggleTask = async (id: string) => {
    try {
      const current = tasks.find((t) => t.id === id);
      if (!current) return;
      await updateTask(id, { completed: !current.completed });
      loadTasks();
    } catch (error) {
      console.error("Error toggling task:", error);
    }
  };

  const deleteTask = (id: string) => {
    Alert.alert("Delete Task", "Are you sure you want to delete this task?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await removeTask(id);
            loadTasks();
          } catch (error) {
            console.error("Error deleting task:", error);
          }
        },
      },
    ]);
  };

  const editTask = (item: Task) => {
    setTask(item.title);
    setEditingId(item.id);
  };

  const renderTask = ({ item }: { item: Task }) => (
    <View style={styles.card}>
      <TouchableOpacity style={styles.checkbox} onPress={() => toggleTask(item.id)}>
        <Ionicons
          name={item.completed ? "checkbox" : "square-outline"}
          size={24}
          color={item.completed ? "#4f46e5" : "#666"}
        />
      </TouchableOpacity>

      <Text style={[styles.taskText, item.completed && styles.completed]}>
        {item.title}
      </Text>

      <View style={styles.actions}>
        <TouchableOpacity style={styles.actionButton} onPress={() => editTask(item)}>
          <Ionicons name="pencil" size={20} color="#666" />
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionButton} onPress={() => deleteTask(item.id)}>
          <Ionicons name="trash" size={20} color="#e74c3c" />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.header}>My Tasks</Text>

      <View style={styles.inputCard}>
        <TextInput
          placeholder="Add a new task..."
          value={task}
          onChangeText={setTask}
          style={styles.input}
          onSubmitEditing={handleAddTask}
        />

        <TouchableOpacity style={styles.addBtn} onPress={handleAddTask}>
          <Text style={styles.addText}>{editingId ? "Update" : "Add"}</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.stats}>
        Total: {tasks.length} | Completed: {tasks.filter((t) => t.completed).length}
      </Text>

      <FlatList
        data={tasks}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        renderItem={renderTask}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="list" size={48} color="#ccc" />
            <Text style={styles.emptyText}>No tasks yet. Add one above!</Text>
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
    padding: 20,
  },
  header: {
    fontSize: 28,
    fontWeight: "bold",
    marginBottom: 15,
    color: "#333",
  },
  inputCard: {
    backgroundColor: "white",
    padding: 15,
    borderRadius: 15,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
    marginBottom: 10,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
    padding: 12,
    marginBottom: 10,
    fontSize: 16,
  },
  addBtn: {
    backgroundColor: "#4f46e5",
    padding: 12,
    borderRadius: 10,
  },
  addText: {
    color: "white",
    textAlign: "center",
    fontWeight: "bold",
    fontSize: 16,
  },
  stats: {
    marginVertical: 10,
    color: "#555",
    fontSize: 14,
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "white",
    padding: 15,
    borderRadius: 15,
    marginBottom: 10,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },
  checkbox: {
    marginRight: 10,
  },
  taskText: {
    flex: 1,
    fontSize: 16,
    color: "#333",
  },
  completed: {
    textDecorationLine: "line-through",
    color: "gray",
  },
  actions: {
    flexDirection: "row",
  },
  actionButton: {
    marginLeft: 10,
    padding: 5,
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
  },
});
