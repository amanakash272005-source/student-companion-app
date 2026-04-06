import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import AttendanceScreen from './screens/AttendanceScreen';
import TimetableScreen from './screens/TimetableScreen';
import AssignmentScreen from './screens/AssignmentScreen';
import NotesScreen from './screens/NotesScreen';
import AIStudyScreen from './screens/AIStudyScreen';

const Tab = createBottomTabNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Tab.Navigator>
        <Tab.Screen name="Attendance" component={AttendanceScreen} />
        <Tab.Screen name="Timetable" component={TimetableScreen} />
        <Tab.Screen name="Assignments" component={AssignmentScreen} />
        <Tab.Screen name="Notes" component={NotesScreen} />
        <Tab.Screen name="AI Study" component={AIStudyScreen} />
      </Tab.Navigator>
    </NavigationContainer>
  );
}