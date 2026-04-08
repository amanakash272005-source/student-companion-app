import React, { useContext } from 'react';
import { View, Text, Button } from 'react-native';
import { AppContext } from '../App';

export default function AttendanceScreen() {
  const { subjects, addSubject } = useContext(AppContext);

  return (
    <View style={{ padding:20 }}>
      <Button title="Add Subject" onPress={() => addSubject("Math")} />
      {subjects.map((s:any) => (
        <Text key={s.id}>{s.name}</Text>
      ))}
    </View>
  );
}