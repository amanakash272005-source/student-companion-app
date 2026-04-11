import { Ionicons } from "@expo/vector-icons";
import React, { useEffect, useState } from "react";
import {
    Alert,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
    RefreshControl,
} from "react-native";
import { Card } from "../components/Card";
import { Badge } from "../components/Badge";
import { LoadingSpinner, EmptyState } from "../components/LoadingSpinner";
import { useAuth } from "../contexts/AuthContext";
import { useTheme } from "../contexts/ThemeContext";
import { Colors, Typography, Spacing, BorderRadius } from "../constants/theme";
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
  const colors = Colors[currentTheme as keyof typeof Colors];
  
  const [tasks, setTasks] = useState<MinimalTask[]>([]);
  const [subjects, setSubjects] = useState<MinimalSubject[]>([]);
  const [noteCount, setNoteCount] = useState(0);
  const [studySessions, setStudySessions] = useState<StudySession[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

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
      Alert.alert("Error", "Failed to load home data. Please try again.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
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

  const averageAttendance =
    subjects.length > 0
      ? Math.round(
          subjects.reduce((acc, subject) => {
            const percentage =
              subject.totalClasses > 0
                ? (subject.attendedClasses / subject.totalClasses) * 100
                : 0;
            return acc + percentage;
          }, 0) / subjects.length,
        )
      : 0;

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
      await createStudySession(today, 60);
      loadData();
      Alert.alert("Success", "Study session logged for today! 🔥");
    } catch (error) {
      console.error("Error logging study session:", error);
      Alert.alert("Error", "Failed to log study session.");
    }
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
  };

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <LoadingSpinner message="Loading your dashboard..." />
      </View>
    );
  }

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      {/* Header Section */}
      <View style={[styles.header, { backgroundColor: colors.surface }]}>
        <View>
          <Text style={[Typography.h2, { color: colors.text }]}>
            {getGreeting()}
          </Text>
          <Text
            style={[
              Typography.bodySmall,
              { color: colors.textSecondary, marginTop: Spacing.xs },
            ]}
          >
            {user?.name || "Student"}
          </Text>
        </View>
        <View
          style={[
            styles.avatarPlaceholder,
            { backgroundColor: colors.primaryLight },
          ]}
        >
          <Ionicons name="person" size={24} color={colors.primary} />
        </View>
      </View>

      {/* Stats Grid */}
      <View style={styles.statsGrid}>
        {/* Tasks Stat */}
        <Card
          style={styles.statCard}
          elevation="sm"
          variant="elevated"
        >
          <View style={styles.statCardInner}>
            <View
              style={[
                styles.statIcon,
                { backgroundColor: colors.success + '20' },
              ]}
            >
              <Ionicons
                name="checkmark-circle"
                size={28}
                color={colors.success}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text
                style={[Typography.labelSmall, { color: colors.textSecondary }]}
              >
                Tasks Completed
              </Text>
              <Text
                style={[
                  Typography.h3,
                  {
                    color: colors.text,
                    marginTop: Spacing.xs,
                  },
                ]}
              >
                {completedTasks}/{totalTasks}
              </Text>
              <Badge
                label={`${pendingTasks} pending`}
                variant="warning"
                size="sm"
                style={{ marginTop: Spacing.sm }}
              />
            </View>
          </View>
        </Card>

        {/* Attendance Stat */}
        <Card
          style={styles.statCard}
          elevation="sm"
          variant="elevated"
        >
          <View style={styles.statCardInner}>
            <View
              style={[
                styles.statIcon,
                { backgroundColor: colors.info + '20' },
              ]}
            >
              <Ionicons name="school" size={28} color={colors.info} />
            </View>
            <View style={{ flex: 1 }}>
              <Text
                style={[Typography.labelSmall, { color: colors.textSecondary }]}
              >
                Attendance
              </Text>
              <Text
                style={[
                  Typography.h3,
                  {
                    color: colors.text,
                    marginTop: Spacing.xs,
                  },
                ]}
              >
                {averageAttendance}%
              </Text>
              <Badge
                label={`${subjects.length} subjects`}
                variant="info"
                size="sm"
                style={{ marginTop: Spacing.sm }}
              />
            </View>
          </View>
        </Card>

        {/* Study Streak Stat (Tappable) */}
        <Card
          style={[styles.statCard, styles.streakCard]}
          elevation="md"
          variant="elevated"
        >
          <TouchableOpacity 
            style={styles.statCardInner}
            onPress={logStudySession}
            activeOpacity={0.7}
          >
            <View
              style={[
                styles.statIcon,
                { backgroundColor: colors.danger + '20' },
              ]}
            >
              <Ionicons name="flame" size={28} color={colors.danger} />
            </View>
            <View style={{ flex: 1 }}>
              <Text
                style={[Typography.labelSmall, { color: colors.textSecondary }]}
              >
                Study Streak
              </Text>
              <Text
                style={[
                  Typography.h3,
                  {
                    color: colors.text,
                    marginTop: Spacing.xs,
                  },
                ]}
              >
                {calculateStreak()}
              </Text>
              <Badge
                label="Tap to log"
                variant="danger"
                size="sm"
                style={{ marginTop: Spacing.sm }}
              />
            </View>
          </TouchableOpacity>
        </Card>

        {/* Notes Stat */}
        <Card
          style={styles.statCard}
          elevation="sm"
          variant="elevated"
        >
          <View style={styles.statCardInner}>
            <View
              style={[
                styles.statIcon,
                { backgroundColor: colors.neutral + '20' },
              ]}
            >
              <Ionicons name="document-text" size={28} color={colors.neutral} />
            </View>
            <View style={{ flex: 1 }}>
              <Text
                style={[Typography.labelSmall, { color: colors.textSecondary }]}
              >
                Notes Created
              </Text>
              <Text
                style={[
                  Typography.h3,
                  {
                    color: colors.text,
                    marginTop: Spacing.xs,
                  },
                ]}
              >
                {noteCount}
              </Text>
              <Badge
                label="Total notes"
                variant="default"
                size="sm"
                style={{ marginTop: Spacing.sm }}
              />
            </View>
          </View>
        </Card>
      </View>

      {/* Pending Tasks Section */}
      {pendingTasks > 0 && (
        <Card style={styles.sectionCard} elevation="sm">
          <View style={styles.sectionHeader}>
            <Text style={[Typography.subheading, { color: colors.text }]}>
              📋 Pending Tasks
            </Text>
            <Badge label={pendingTasks.toString()} variant="warning" size="sm" />
          </View>

          {tasks
            .filter((task) => !task.completed)
            .slice(0, 4)
            .map((task, index) => (
              <View
                key={task.id}
                style={[
                  styles.taskItem,
                  {
                    borderBottomColor: colors.border,
                    borderBottomWidth: index < 3 ? 1 : 0,
                  },
                ]}
              >
                <View
                  style={[
                    styles.taskIndicator,
                    { backgroundColor: colors.warning + '20' },
                  ]}
                >
                  <View
                    style={[
                      styles.taskDot,
                      { backgroundColor: colors.warning },
                    ]}
                  />
                </View>
                <Text
                  style={[Typography.body, { color: colors.text, flex: 1 }]}
                  numberOfLines={1}
                >
                  {task.title}
                </Text>
              </View>
            ))}

          {pendingTasks > 4 && (
            <Text
              style={[
                Typography.caption,
                {
                  color: colors.primary,
                  marginTop: Spacing.md,
                  fontWeight: '600',
                },
              ]}
            >
              +{pendingTasks - 4} more tasks
            </Text>
          )}
        </Card>
      )}

      {/* Motivation Section */}
      <Card
        style={[
          styles.sectionCard,
          { backgroundColor: colors.primary + '10' },
        ]}
        elevation="sm"
        variant="outlined"
      >
        <View style={styles.motivationCard}>
          <Ionicons name="bulb" size={40} color={colors.primary} />
          <Text
            style={[
              Typography.subheading,
              {
                color: colors.text,
                textAlign: 'center',
                marginTop: Spacing.md,
              },
            ]}
          >
            Stay Consistent
          </Text>
          <Text
            style={[
              Typography.bodySmall,
              {
                color: colors.textSecondary,
                textAlign: 'center',
                marginTop: Spacing.sm,
                fontStyle: 'italic',
              },
            ]}
          >
            "The only way to do great work is to love what you do."
          </Text>
          <Text
            style={[
              Typography.caption,
              {
                color: colors.primary,
                textAlign: 'center',
                marginTop: Spacing.md,
              },
            ]}
          >
            — Steve Jobs
          </Text>
        </View>
      </Card>

      <View style={{ height: Spacing.xxl }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.xl,
    borderBottomLeftRadius: BorderRadius.xl,
    borderBottomRightRadius: BorderRadius.xl,
    marginBottom: Spacing.xl,
  },
  avatarPlaceholder: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.xl,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.xl,
    gap: Spacing.lg,
    justifyContent: 'space-between',
  },
  statCard: {
    flex: 1,
    minWidth: '48%',
  },
  streakCard: {
    borderWidth: 2,
    borderColor: '#FEA500',
  },
  statCardInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  statIcon: {
    width: 56,
    height: 56,
    borderRadius: BorderRadius.lg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sectionCard: {
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.xl,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  taskItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    gap: Spacing.md,
  },
  taskIndicator: {
    width: 32,
    height: 32,
    borderRadius: BorderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  taskDot: {
    width: 8,
    height: 8,
    borderRadius: BorderRadius.full,
  },
  motivationCard: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: Spacing.lg,
  },
text: {
  textAlign: "center"
}
  
});
