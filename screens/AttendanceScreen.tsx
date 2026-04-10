import { Ionicons } from "@expo/vector-icons";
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
import {
  createSubject,
  deleteSubject as deleteSubjectApi,
  getSubjects,
  updateSubjectAttendance,
} from "../services/api";

interface Subject {
  id: string;
  name: string;
  totalClasses: number;
  attendedClasses: number;
}

export default function AttendanceScreen() {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [newSubjectName, setNewSubjectName] = useState("");

  useEffect(() => {
    loadSubjects();
  }, []);

  const loadSubjects = async () => {
    try {
      const data = await getSubjects();
      setSubjects(data || []);
    } catch (error) {
      console.error("Error loading subjects:", error);
    }
  };

  const addSubject = async () => {
    if (!newSubjectName.trim()) return;

    try {
      await createSubject(newSubjectName.trim());
      setNewSubjectName("");
      loadSubjects();
    } catch (error) {
      console.error("Error adding subject:", error);
    }
  };

  const markAttendance = async (subjectId: string, attended: boolean) => {
    try {
      await updateSubjectAttendance(subjectId, attended);
      loadSubjects();
    } catch (error) {
      console.error("Error updating attendance:", error);
    }
  };

  const deleteSubject = (subjectId: string) => {
    Alert.alert("Delete Subject", "Are you sure you want to delete this subject?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await deleteSubjectApi(subjectId);
            loadSubjects();
          } catch (error) {
            console.error("Error deleting subject:", error);
          }
        },
      },
    ]);
  };

  const getAttendancePercentage = (subject: Subject): number => {
    if (subject.totalClasses === 0) return 0;
    return Math.round((subject.attendedClasses / subject.totalClasses) * 100);
  };

  const getAttendanceColor = (percentage: number): string => {
    if (percentage >= 75) return "#27ae60";
    if (percentage >= 50) return "#f39c12";
    return "#e74c3c";
  };

  const renderSubject = ({ item }: { item: Subject }) => {
    const percentage = getAttendancePercentage(item);
    const color = getAttendanceColor(percentage);

    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.subjectName}>{item.name}</Text>
          <TouchableOpacity
            style={styles.deleteButton}
            onPress={() => deleteSubject(item.id)}
          >
            <Ionicons name="trash" size={20} color="#e74c3c" />
          </TouchableOpacity>
        </View>

        <View style={styles.statsContainer}>
          <View style={styles.stat}>
            <Text style={styles.statLabel}>Attended</Text>
            <Text style={styles.statValue}>{item.attendedClasses}</Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statLabel}>Total</Text>
            <Text style={styles.statValue}>{item.totalClasses}</Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statLabel}>Percentage</Text>
            <Text style={[styles.statValue, { color }]}>{percentage}%</Text>
          </View>
        </View>

        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${percentage}%`, backgroundColor: color }]} />
        </View>

        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={[styles.attendanceButton, styles.presentButton]}
            onPress={() => markAttendance(item.id, true)}
          >
            <Ionicons name="checkmark-circle" size={20} color="white" />
            <Text style={styles.buttonText}>Present</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.attendanceButton, styles.absentButton]}
            onPress={() => markAttendance(item.id, false)}
          >
            <Ionicons name="close-circle" size={20} color="white" />
            <Text style={styles.buttonText}>Absent</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Attendance Tracker</Text>

      <View style={styles.inputCard}>
        <TextInput
          placeholder="Enter subject name..."
          value={newSubjectName}
          onChangeText={setNewSubjectName}
          style={styles.input}
          onSubmitEditing={addSubject}
        />
        <TouchableOpacity style={styles.addBtn} onPress={addSubject}>
          <Text style={styles.addText}>Add Subject</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={subjects}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        renderItem={renderSubject}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="school" size={48} color="#ccc" />
            <Text style={styles.emptyText}>
              No subjects added yet. Add one above to start tracking!
            </Text>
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
    marginBottom: 20,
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
  card: {
    backgroundColor: "white",
    padding: 15,
    borderRadius: 15,
    marginBottom: 15,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  subjectName: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
  },
  deleteButton: {
    padding: 5,
  },
  statsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 15,
  },
  stat: {
    flex: 1,
    alignItems: "center",
  },
  statLabel: {
    fontSize: 12,
    color: "#666",
    marginBottom: 4,
  },
  statValue: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
  },
  progressBar: {
    height: 10,
    backgroundColor: "#e5e7eb",
    borderRadius: 10,
    overflow: "hidden",
    marginBottom: 15,
  },
  progressFill: {
    height: "100%",
    borderRadius: 10,
  },
  buttonContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  attendanceButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 12,
    borderRadius: 10,
  },
  presentButton: {
    backgroundColor: "#27ae60",
    marginRight: 8,
  },
  absentButton: {
    backgroundColor: "#e74c3c",
  },
  buttonText: {
    color: "white",
    marginLeft: 8,
    fontWeight: "600",
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 50,
  },
  emptyText: {
    marginTop: 10,
    textAlign: "center",
    color: "#999",
    fontSize: 16,
  },
});
