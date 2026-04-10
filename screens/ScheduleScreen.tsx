import React, { useEffect, useState } from "react";
import {
  Alert,
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Card } from "../components/Card";
import {
  createScheduleItem,
  deleteScheduleItem as deleteScheduleItemApi,
  getSchedule,
  updateScheduleItem,
} from "../services/api";
import { ScheduleItem } from "../types";

const DAYS = [
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
  "sunday",
] as const;

const DAY_LABELS = {
  monday: "Monday",
  tuesday: "Tuesday",
  wednesday: "Wednesday",
  thursday: "Thursday",
  friday: "Friday",
  saturday: "Saturday",
  sunday: "Sunday",
};

export default function ScheduleScreen() {
  const [schedule, setSchedule] = useState<ScheduleItem[]>([]);
  const [selectedDay, setSelectedDay] = useState<(typeof DAYS)[number]>("monday");
  const [subject, setSubject] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [location, setLocation] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState(false);

  useEffect(() => {
    loadSchedule();
  }, []);

  const loadSchedule = async () => {
    try {
      const data = await getSchedule();
      setSchedule(data || []);
    } catch (error) {
      console.error("Error loading schedule:", error);
    }
  };

  const handleAddSchedule = async () => {
    if (!subject.trim() || !startTime.trim() || !endTime.trim()) return;

    try {
      if (editingId) {
        await updateScheduleItem(editingId, {
          day: selectedDay,
          subject: subject.trim(),
          startTime: startTime.trim(),
          endTime: endTime.trim(),
          location: location.trim() || undefined,
        });
        setEditingId(null);
      } else {
        await createScheduleItem({
          day: selectedDay,
          subject: subject.trim(),
          startTime: startTime.trim(),
          endTime: endTime.trim(),
          location: location.trim() || undefined,
        });
      }
      setSubject("");
      setStartTime("");
      setEndTime("");
      setLocation("");
      setIsAdding(false);
      loadSchedule();
    } catch (error) {
      console.error("Error saving schedule item:", error);
    }
  };

  const deleteScheduleItem = (id: string) => {
    Alert.alert("Delete Schedule Item", "Are you sure you want to delete this schedule item?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await deleteScheduleItemApi(id);
            loadSchedule();
          } catch (error) {
            console.error("Error deleting schedule item:", error);
          }
        },
      },
    ]);
  };

  const editScheduleItem = (item: ScheduleItem) => {
    setSubject(item.subject);
    setStartTime(item.startTime);
    setEndTime(item.endTime);
    setLocation(item.location || "");
    setSelectedDay(item.day);
    setEditingId(item.id);
    setIsAdding(true);
  };

  const cancelEdit = () => {
    setSubject("");
    setStartTime("");
    setEndTime("");
    setLocation("");
    setEditingId(null);
    setIsAdding(false);
  };

  const getCurrentDay = (): (typeof DAYS)[number] => {
    const today = new Date().getDay();
    const dayIndex = today === 0 ? 6 : today - 1;
    return DAYS[dayIndex];
  };

  const filteredSchedule = schedule
    .filter((item) => item.day === selectedDay)
    .sort((a, b) => a.startTime.localeCompare(b.startTime));

  const renderScheduleItem = ({ item }: { item: ScheduleItem }) => (
    <Card style={styles.scheduleCard}>
      <View style={styles.scheduleHeader}>
        <Text style={styles.subjectName}>{item.subject}</Text>
        <TouchableOpacity style={styles.deleteButton} onPress={() => deleteScheduleItem(item.id)}>
          <Ionicons name="trash" size={20} color="#e74c3c" />
        </TouchableOpacity>
      </View>

      <View style={styles.timeContainer}>
        <Ionicons name="time" size={16} color="#666" />
        <Text style={styles.timeText}>{item.startTime} - {item.endTime}</Text>
      </View>

      {item.location && (
        <View style={styles.locationContainer}>
          <Ionicons name="location" size={16} color="#666" />
          <Text style={styles.locationText}>{item.location}</Text>
        </View>
      )}

      <TouchableOpacity style={styles.editButton} onPress={() => editScheduleItem(item)}>
        <Ionicons name="pencil" size={16} color="#4f46e5" />
        <Text style={styles.editText}>Edit</Text>
      </TouchableOpacity>
    </Card>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Schedule</Text>
        <TouchableOpacity style={styles.addButton} onPress={() => setIsAdding(!isAdding)}>
          <Ionicons name={isAdding ? "close" : "add"} size={24} color="#4f46e5" />
        </TouchableOpacity>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.daySelector} contentContainerStyle={styles.daySelectorContent}>
        {DAYS.map((day) => (
          <TouchableOpacity
            key={day}
            style={[
              styles.dayButton,
              selectedDay === day && styles.selectedDayButton,
              getCurrentDay() === day && styles.currentDayButton,
            ]}
            onPress={() => setSelectedDay(day)}
          >
            <Text
              style={[
                styles.dayText,
                selectedDay === day && styles.selectedDayText,
                getCurrentDay() === day && styles.currentDayText,
              ]}
            >
              {DAY_LABELS[day].slice(0, 3)}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {isAdding && (
        <Card style={styles.inputCard}>
          <TextInput placeholder="Subject name..." value={subject} onChangeText={setSubject} style={styles.input} />
          <View style={styles.timeInputs}>
            <TextInput placeholder="Start time (e.g., 9:00 AM)" value={startTime} onChangeText={setStartTime} style={[styles.input, styles.timeInput]} />
            <TextInput placeholder="End time (e.g., 10:30 AM)" value={endTime} onChangeText={setEndTime} style={[styles.input, styles.timeInput]} />
          </View>
          <TextInput placeholder="Location (optional)..." value={location} onChangeText={setLocation} style={styles.input} />
          <View style={styles.inputButtons}>
            <TouchableOpacity style={styles.cancelButton} onPress={cancelEdit}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.saveButton} onPress={handleAddSchedule}>
              <Text style={styles.saveText}>{editingId ? "Update" : "Save"}</Text>
            </TouchableOpacity>
          </View>
        </Card>
      )}

      <FlatList
        data={filteredSchedule}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        renderItem={renderScheduleItem}
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="calendar" size={48} color="#ccc" />
            <Text style={styles.emptyText}>
              No classes scheduled for {DAY_LABELS[selectedDay]}. Tap the + button to add one!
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
  daySelector: {
    maxHeight: 60,
    marginBottom: 10,
  },
  daySelectorContent: {
    paddingHorizontal: 20,
  },
  dayButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginRight: 8,
    borderRadius: 20,
    backgroundColor: "#f0f0f0",
  },
  selectedDayButton: {
    backgroundColor: "#4f46e5",
  },
  currentDayButton: {
    backgroundColor: "#27ae60",
  },
  dayText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#666",
  },
  selectedDayText: {
    color: "white",
  },
  currentDayText: {
    color: "white",
  },
  inputCard: {
    marginHorizontal: 20,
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
  timeInputs: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  timeInput: {
    flex: 0.48,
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
  scheduleCard: {
    marginBottom: 15,
  },
  scheduleHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 8,
  },
  subjectName: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    flex: 1,
    marginRight: 10,
  },
  deleteButton: {
    padding: 5,
  },
  timeContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 5,
  },
  timeText: {
    fontSize: 14,
    color: "#666",
    marginLeft: 8,
  },
  locationContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  locationText: {
    fontSize: 14,
    color: "#666",
    marginLeft: 8,
  },
  editButton: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-end",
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
