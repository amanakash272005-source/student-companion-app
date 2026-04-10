import { Ionicons } from "@expo/vector-icons";
import React, { useEffect, useState } from "react";
import {
    Alert,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { Card } from "../components/Card";
import { useAuth } from "../contexts/AuthContext";
import { useTheme } from "../contexts/ThemeContext";
import {
    createStudySession,
    getNotes,
    getStudySessions,
    getSubjects,
    getTasks,
} from "../services/api";

interface MinimalTask {
  id: string;
  title: string;
  completed: boolean;
}

interface MinimalSubject {
  id: string;
  name: string;
  totalClasses: number;
  attendedClasses: number;
}

interface StudySession {
  id: string;
  date: string;
  duration: number;
}

export default function HomeScreen() {
  const { user } = useAuth();
  const { currentTheme } = useTheme();
  const [tasks, setTasks] = useState<MinimalTask[]>([]);
  const [subjects, setSubjects] = useState<MinimalSubject[]>([]);
  const [noteCount, setNoteCount] = useState(0);
  const [studySessions, setStudySessions] = useState<StudySession[]>([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [tasksData, subjectsData, notesData, sessionsData] =
        await Promise.all([
          getTasks(),
          getSubjects(),
          getNotes(),
          getStudySessions(),
        ]);
      setTasks(tasksData || []);
      setSubjects(subjectsData || []);
      setNoteCount(notesData?.length ?? 0);
      setStudySessions(sessionsData || []);
    } catch (error) {
      console.error("Error loading home data:", error);
    }
  };

  const completedTasks = tasks.filter((task) => task.completed).length;
  const totalTasks = tasks.length;
  const pendingTasks = totalTasks - completedTasks;

  const calculateStreak = () => {
    const today = new Date().toISOString().split("T")[0];
    const sessionDates = new Set(studySessions.map((s) => s.date));
    let streak = 0;
    let currentDate = new Date(today);

    while (sessionDates.has(currentDate.toISOString().split("T")[0])) {
      streak++;
      currentDate.setDate(currentDate.getDate() - 1);
    }

    return streak;
  };

  const logStudySession = async () => {
    const today = new Date().toISOString().split("T")[0];
    const existing = studySessions.find((s) => s.date === today);
    if (existing) {
      Alert.alert(
        "Already logged",
        "You have already logged a study session for today.",
      );
      return;
    }
    try {
      await createStudySession(today, 60); // assume 60 minutes
      loadData();
    } catch (error) {
      console.error("Error logging study session:", error);
    }
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.greeting}>
          {getGreeting()}, {user?.name || "Student"}!
        </Text>
        <Text style={styles.subtitle}>Here's your study overview</Text>
        <Text style={styles.themeText}>Theme: {currentTheme}</Text>
      </View>

      <View style={styles.statsContainer}>
        <Card style={styles.statCard}>
          <View style={styles.statHeader}>
            <Ionicons name="checkmark-circle" size={24} color="#27ae60" />
            <Text
              style={styles.statValue}
            >{`${completedTasks}/${totalTasks}`}</Text>
          </View>
          <Text style={styles.statTitle}>Tasks Completed</Text>
          <Text style={styles.statSubtitle}>{`${pendingTasks} pending`}</Text>
        </Card>

        <Card style={styles.statCard}>
          <View style={styles.statHeader}>
            <Ionicons name="school" size={24} color="#3498db" />
            <Text style={styles.statValue}>{`${averageAttendance}%`}</Text>
          </View>
          <Text style={styles.statTitle}>Average Attendance</Text>
          <Text
            style={styles.statSubtitle}
          >{`${subjects.length} subjects`}</Text>
        </Card>

        <TouchableOpacity style={styles.statCard} onPress={logStudySession}>
          <View style={styles.statHeader}>
            <Ionicons name="flame" size={24} color="#e74c3c" />
            <Text style={styles.statValue}>{calculateStreak()}</Text>
          </View>
          <Text style={styles.statTitle}>Study Streak</Text>
          <Text style={styles.statSubtitle}>days in a row</Text>
        </TouchableOpacity>

        <Card style={styles.statCard}>
          <View style={styles.statHeader}>
            <Ionicons name="document-text" size={24} color="#9b59b6" />
            <Text style={styles.statValue}>{noteCount}</Text>
          </View>
          <Text style={styles.statTitle}>Notes Created</Text>
          <Text style={styles.statSubtitle}>total notes</Text>
        </Card>
      </View>

      {pendingTasks > 0 && (
        <Card style={styles.upcomingTasks}>
          <Text style={styles.sectionTitle}>Upcoming Tasks</Text>
          {tasks
            .filter((task) => !task.completed)
            .slice(0, 3)
            .map((task) => (
              <View key={task.id} style={styles.taskItem}>
                <View style={styles.taskDot} />
                <Text style={styles.taskTitle}>{task.title}</Text>
              </View>
            ))}
          {pendingTasks > 3 && (
            <Text style={styles.moreTasks}>+{pendingTasks - 3} more tasks</Text>
          )}
        </Card>
      )}

      <Card style={styles.motivation}>
        <Ionicons name="bulb" size={32} color="#f39c12" />
        <Text style={styles.motivationText}>
          "The beautiful thing about learning is that no one can take it away
          from you."
        </Text>
        <Text style={styles.motivationAuthor}>- B.B. King</Text>
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f3f4f6",
  },
  header: {
    padding: 20,
    paddingBottom: 5,
  },
  greeting: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#111827",
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 16,
    color: "#6b7280",
  },
  themeText: {
    marginTop: 10,
    fontSize: 12,
    color: "#9ca3af",
  },
  statsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  statCard: {
    width: "48%",
    marginBottom: 15,
    marginHorizontal: "1%",
  },
  statHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  statValue: {
    fontSize: 24,
    fontWeight: "bold",
  },
  statTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#111827",
    marginBottom: 2,
  },
  statSubtitle: {
    fontSize: 12,
    color: "#6b7280",
  },
  upcomingTasks: {
    marginHorizontal: 20,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#111827",
    marginBottom: 15,
  },
  taskItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
  },
  taskDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#4f46e5",
    marginRight: 12,
  },
  taskTitle: {
    fontSize: 14,
    color: "#111827",
    flex: 1,
  },
  moreTasks: {
    fontSize: 12,
    color: "#6b7280",
    fontStyle: "italic",
    marginTop: 5,
  },
  motivation: {
    marginHorizontal: 20,
    marginBottom: 30,
    alignItems: "center",
    padding: 20,
  },
  motivationText: {
    fontSize: 16,
    fontStyle: "italic",
    color: "#111827",
    textAlign: "center",
    marginTop: 10,
    marginBottom: 5,
  },
  motivationAuthor: {
    fontSize: 14,
    color: "#6b7280",
    textAlign: "center",
  },
});
