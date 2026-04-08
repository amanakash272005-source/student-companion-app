// screens/TasksScreen.tsx
import React, { useContext } from 'react';
import { View, Text, Button, StyleSheet } from 'react-native';
import { AppContext } from '../App';

export default function TasksScreen() {
  const { tasks, addTask } = useContext(AppContext);

  const handleAddTask = () => {
    addTask({
      title: 'New Task',
      description: 'This is a test task',
      dueDate: new Date().toISOString(),
      priority: 'medium',
      completed: false,
    });
  };

  return (
    <View style={styles.container}>
      <Text style={styles.text}>Tasks Screen</Text>
      <Button title="Add Task" onPress={handleAddTask} />
      <Text>Total Tasks: {tasks.length}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff' },
  text: { fontSize: 20, fontWeight: 'bold', marginBottom: 20 },
});