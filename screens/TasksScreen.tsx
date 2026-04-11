import React, { useEffect, useState } from "react";
import {
  Alert,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  RefreshControl,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { createTask, deleteTask as removeTask, getTasks, updateTask } from "../services/api";
import { Card } from "../components/Card";
import { ScreenHeader } from "../components/ScreenHeader";
import { TextInputField } from "../components/TextInputField";
import { Button } from "../components/Button";
import { Badge } from "../components/Badge";
import { LoadingSpinner, EmptyState } from "../components/LoadingSpinner";
import { useTheme } from "../contexts/ThemeContext";
import { Colors, Typography, Spacing, BorderRadius } from "../constants/theme";

interface Task {
  id: string;
  title: string;
  completed: boolean;
}

export default function TasksScreen() {
  const { currentTheme } = useTheme();
  const colors = Colors[currentTheme as keyof typeof Colors];
  
  const [task, setTask] = useState("");
  const [tasks, setTasks] = useState<Task[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadTasks();
  }, []);

  const loadTasks = async () => {
    try {
      setError(null);
      const data = await getTasks();
      setTasks(data || []);
    } catch (err) {
      console.error("Error loading tasks:", err);
      setError("Failed to load tasks. Please try again.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadTasks();
  };

  const handleAddTask = async () => {
    if (!task.trim()) {
      Alert.alert("Validation", "Please enter a task title.");
      return;
    }

    try {
      if (editingId) {
        const existing = tasks.find((t) => t.id === editingId);
        await updateTask(editingId, {
          title: task.trim(),
          completed: existing?.completed,
        });
        Alert.alert("Success", "Task updated successfully.");
      } else {
        await createTask(task.trim());
        Alert.alert("Success", "Task created successfully.");
      }
      setTask("");
      setEditingId(null);
      setIsAdding(false);
      loadTasks();
    } catch (err) {
      console.error("Error saving task:", err);
      Alert.alert("Error", "Failed to save task. Please try again.");
    }
  };

  const toggleTask = async (id: string) => {
    try {
      const current = tasks.find((t) => t.id === id);
      if (!current) return;
      await updateTask(id, { completed: !current.completed });
      loadTasks();
    } catch (err) {
      console.error("Error toggling task:", err);
      Alert.alert("Error", "Failed to update task.");
    }
  };

  const deleteTask = (id: string) => {
    Alert.alert(
      "Delete Task",
      "Are you sure you want to delete this task?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await removeTask(id);
              loadTasks();
              Alert.alert("Success", "Task deleted.");
            } catch (err) {
              console.error("Error deleting task:", err);
              Alert.alert("Error", "Failed to delete task.");
            }
          },
        },
      ]
    );
  };

  const editTask = (item: Task) => {
    setTask(item.title);
    setEditingId(item.id);
    setIsAdding(true);
  };

  const cancelEdit = () => {
    setTask("");
    setEditingId(null);
    setIsAdding(false);
  };

  const completedCount = tasks.filter((t) => t.completed).length;
  const completionPercentage = tasks.length > 0 
    ? Math.round((completedCount / tasks.length) * 100)
    : 0;

  const renderTask = ({ item }: { item: Task }) => (
    <Card
      style={styles.taskCard}
      elevation="sm"
      variant={item.completed ? "outlined" : "elevated"}
    >
      <TouchableOpacity
        style={styles.taskContent}
        onPress={() => toggleTask(item.id)}
        activeOpacity={0.7}
      >
        <View
          style={[
            styles.checkbox,
            item.completed && {
              backgroundColor: colors.success,
            },
            !item.completed && {
              backgroundColor: colors.surfaceVariant,
              borderWidth: 2,
              borderColor: colors.border,
            },
          ]}
        >
          {item.completed && (
            <Ionicons name="checkmark" size={16} color={colors.surface} />
          )}
        </View>

        <Text
          style={[
            Typography.body,
            {
              color: item.completed ? colors.textTertiary : colors.text,
              flex: 1,
              textDecorationLine: item.completed ? 'line-through' : 'none',
            },
          ]}
          numberOfLines={2}
        >
          {item.title}
        </Text>

        {item.completed && (
          <Badge
            label="Done"
            variant="success"
            size="sm"
          />
        )}
      </TouchableOpacity>

      <View style={styles.taskActions}>
        <TouchableOpacity
          style={[styles.actionButton, { backgroundColor: colors.primaryLight }]}
          onPress={() => editTask(item)}
        >
          <Ionicons name="pencil" size={16} color={colors.primary} />
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionButton, { backgroundColor: colors.danger + '20' }]}
          onPress={() => deleteTask(item.id)}
        >
          <Ionicons name="trash" size={16} color={colors.danger} />
        </TouchableOpacity>
      </View>
    </Card>
  );

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <ScreenHeader title="My Tasks" />
        <LoadingSpinner message="Loading tasks..." />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScreenHeader 
        title="My Tasks"
        rightIcon={isAdding ? "close" : "add"}
        onRightPress={() => {
          if (isAdding) {
            cancelEdit();
          } else {
            setIsAdding(true);
          }
        }}
      />

      {/* Error Message */}
      {error && (
        <Card
          style={[styles.errorCard, { backgroundColor: colors.danger + '10' }]}
          elevation="sm"
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.md }}>
            <Ionicons name="alert-circle" size={20} color={colors.danger} />
            <Text style={[Typography.body, { color: colors.danger, flex: 1 }]}>
              {error}
            </Text>
          </View>
        </Card>
      )}

      {/* Stats Section */}
      <Card style={styles.statsCard} elevation="sm" variant="outlined">
        <View style={styles.statsContent}>
          <View>
            <Text style={[Typography.caption, { color: colors.textSecondary }]}>
              Total Tasks
            </Text>
            <Text style={[Typography.h3, { color: colors.text, marginTop: Spacing.xs }]}>
              {tasks.length}
            </Text>
          </View>

          <View style={styles.statsDivider} />

          <View>
            <Text style={[Typography.caption, { color: colors.textSecondary }]}>
              Completed
            </Text>
            <Text
              style={[
                Typography.h3,
                { color: colors.success, marginTop: Spacing.xs },
              ]}
            >
              {completedCount}
            </Text>
          </View>

          <View style={styles.statsDivider} />

          <View>
            <Text style={[Typography.caption, { color: colors.textSecondary }]}>
              Completion
            </Text>
            <Text
              style={[
                Typography.h3,
                { color: colors.primary, marginTop: Spacing.xs },
              ]}
            >
              {completionPercentage}%
            </Text>
          </View>
        </View>

        {/* Progress Bar */}
        <View
          style={[
            styles.progressBar,
            { backgroundColor: colors.border, marginTop: Spacing.md },
          ]}
        >
          <View
            style={[
              styles.progressFill,
              {
                backgroundColor: colors.primary,
                width: `${completionPercentage}%`,
              },
            ]}
          />
        </View>
      </Card>

      {/* Add/Edit Task Form */}
      {isAdding && (
        <Card
          style={[styles.formCard, { backgroundColor: colors.primaryLight }]}
          elevation="md"
        >
          <Text style={[Typography.label, { color: colors.primary, marginBottom: Spacing.md }]}>
            {editingId ? "Edit Task" : "Add New Task"}
          </Text>

          <TextInputField
            placeholder="Enter task title..."
            value={task}
            onChangeText={setTask}
            icon="list"
            containerStyle={{ marginBottom: Spacing.lg }}
          />

          <View style={styles.formActions}>
            <Button
              onPress={cancelEdit}
              variant="secondary"
              size="md"
              style={{ flex: 1 }}
            >
              Cancel
            </Button>
            <Button
              onPress={handleAddTask}
              variant="primary"
              size="md"
              style={{ flex: 1 }}
            >
              {editingId ? "Update" : "Add Task"}
            </Button>
          </View>
        </Card>
      )}

      {/* Tasks List */}
      <FlatList
        data={[
          ...tasks.filter((t) => !t.completed),
          ...tasks.filter((t) => t.completed),
        ]}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        renderItem={renderTask}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <EmptyState
            icon="list"
            title="No tasks yet"
            subtitle="Add a task to get started"
            actionLabel="Add Task"
            onAction={() => setIsAdding(true)}
          />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  errorCard: {
    marginHorizontal: Spacing.lg,
    marginTop: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  statsCard: {
    marginHorizontal: Spacing.lg,
    marginTop: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  statsContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  statsDivider: {
    width: 1,
    height: 40,
    backgroundColor: '#E5E7EB',
    marginHorizontal: Spacing.md,
  },
  progressBar: {
    height: 8,
    borderRadius: BorderRadius.full,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: BorderRadius.full,
  },
  formCard: {
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  formActions: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  taskCard: {
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  taskContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    marginBottom: Spacing.md,
  },
  checkbox: {
    width: 32,
    height: 32,
    borderRadius: BorderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
    flexShrink: 0,
  },
  taskActions: {
    flexDirection: 'row',
    gap: Spacing.md,
    justifyContent: 'flex-end',
  },
  actionButton: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    paddingBottom: Spacing.xxl,
  },
const styles = StyleSheet.create({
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