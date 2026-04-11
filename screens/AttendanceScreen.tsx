import { Ionicons } from "@expo/vector-icons";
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

import {
  createSubject,
  deleteSubject as deleteSubjectApi,
  getSubjects,
  updateSubjectAttendance,
} from "../services/api";

import { Card } from "../components/Card";
import { ScreenHeader } from "../components/ScreenHeader";
import { TextInputField } from "../components/TextInputField";
import { Button } from "../components/Button";
import { Badge } from "../components/Badge";
import { LoadingSpinner, EmptyState } from "../components/LoadingSpinner";

import { useTheme } from "../contexts/ThemeContext";
import { Colors, Typography, Spacing, BorderRadius } from "../constants/theme";

interface Subject {
  id: string;
  name: string;
  totalClasses: number;
  attendedClasses: number;
}

export default function AttendanceScreen() {
  const { currentTheme } = useTheme();
  const colors = Colors[currentTheme as keyof typeof Colors];

  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [newSubjectName, setNewSubjectName] = useState("");
  const [isAdding, setIsAdding] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadSubjects();
  }, []);

  const loadSubjects = async () => {
    try {
      const data = await getSubjects();
      setSubjects(data || []);
    } catch (error) {
      Alert.alert("Error", "Failed to load subjects.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadSubjects();
  };

  const addSubject = async () => {
    if (!newSubjectName.trim()) {
      Alert.alert("Validation", "Enter subject name.");
      return;
    }

    try {
      await createSubject(newSubjectName.trim());
      setNewSubjectName("");
      setIsAdding(false);
      loadSubjects();
    } catch {
      Alert.alert("Error", "Failed to add subject.");
    }
  };

  const markAttendance = async (id: string, attended: boolean) => {
    try {
      await updateSubjectAttendance(id, attended);
      loadSubjects();
    } catch {
      Alert.alert("Error", "Failed to update.");
    }
  };

  const deleteSubject = (id: string) => {
    Alert.alert("Delete", "Are you sure?", [
      { text: "Cancel" },
      {
        text: "Delete",
        onPress: async () => {
          await deleteSubjectApi(id);
          loadSubjects();
        },
      },
    ]);
  };

  const getPercentage = (s: Subject) =>
    s.totalClasses === 0
      ? 0
      : Math.round((s.attendedClasses / s.totalClasses) * 100);

  const renderSubject = ({ item }: { item: Subject }) => {
    const percentage = getPercentage(item);

    return (
      <Card style={styles.subjectCard}>
        {/* Header */}
        <View style={styles.subjectHeader}>
          <View style={styles.subjectTitleContainer}>
            <Ionicons name="book" size={22} color={colors.primary} />
            <Text style={[Typography.subheading, { color: colors.text }]}>
              {item.name}
            </Text>
          </View>

          <TouchableOpacity onPress={() => deleteSubject(item.id)}>
            <Ionicons name="trash" size={20} color={colors.danger} />
          </TouchableOpacity>
        </View>

        {/* Stats */}
        <View style={styles.statsGrid}>
          <Text style={{ color: colors.text }}>
            {item.attendedClasses}/{item.totalClasses}
          </Text>
          <Badge label={`${percentage}%`} />
        </View>

        {/* Progress */}
        <View style={styles.progressTrack}>
          <View
            style={[
              styles.progressFill,
              {
                width: `${Math.min(percentage, 100)}%`,
                backgroundColor: colors.primary,
              },
            ]}
          />
        </View>

        {/* Buttons */}
        <View style={styles.actionButtons}>
          <Button onPress={() => markAttendance(item.id, true)} variant="success">
            Present
          </Button>
          <Button onPress={() => markAttendance(item.id, false)} variant="danger">
            Absent
          </Button>
        </View>
      </Card>
    );
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <LoadingSpinner message="Loading..." />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScreenHeader
        title="Attendance"
        rightIcon={isAdding ? "close" : "add"}
        onRightPress={() => setIsAdding(!isAdding)}
      />

      {isAdding && (
        <Card style={styles.formCard}>
          <TextInputField
            placeholder="Subject name"
            value={newSubjectName}
            onChangeText={setNewSubjectName}
          />
          <Button onPress={addSubject}>Add</Button>
        </Card>
      )}

      <FlatList
        data={subjects}
        keyExtractor={(i) => i.id}
        renderItem={renderSubject}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={<EmptyState title="No subjects" />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  formCard: {
    margin: Spacing.lg,
  },

  subjectCard: {
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.lg,
  },

  subjectHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: Spacing.md,
  },

  subjectTitleContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },

  statsGrid: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: Spacing.md,
  },

  progressTrack: {
    height: 10,
    backgroundColor: "#eee",
    borderRadius: 10,
    overflow: "hidden",
    marginBottom: Spacing.md,
  },

  progressFill: {
    height: "100%",
  },

  actionButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
  },

  listContent: {
    paddingBottom: Spacing.xxl,
  },
});