import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { COLORS } from "../theme/colors";

interface TaskItemProps {
  title: string;
  date: string;
  stripColor: string;
  completed?: boolean;
  onToggle: () => void;
  onPressTask?: () => void;
}

export default function TaskItem({ title, date, stripColor, completed, onToggle, onPressTask }: TaskItemProps) {
  return (
    <TouchableOpacity style={styles.card} onPress={onPressTask}>
      <View style={[styles.strip, { backgroundColor: stripColor }]} />
      <View style={styles.content}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.date}>🗓️ {date}</Text>
      </View>
      <TouchableOpacity style={styles.checkboxContainer} onPress={onToggle}>
        <View style={[styles.checkbox, completed ? styles.checkboxCompleted : styles.checkboxPending]}>
          {completed && <Text style={styles.checkmark}>✓</Text>}
        </View>
      </TouchableOpacity>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row", 
    backgroundColor: COLORS.card,
    borderRadius: 16,
    marginBottom: 12,
    height: 70,
    marginTop: 10
  },
  strip: {
    width: 15,
    borderTopLeftRadius: 16,
    borderBottomLeftRadius: 16,
  },
  content: {
    flex: 1, 
    justifyContent: "center",
    paddingLeft: 15,
  },
  title: {
    color: COLORS.textMain,
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 4,
  },
  date: {
    color: COLORS.textSub,
    fontSize: 13,
  },
  checkboxContainer: {
    justifyContent: "center",
    paddingRight: 20,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12, 
    borderWidth: 2,
    justifyContent: "center",
    alignItems: "center",
  },
  checkboxPending: {
    borderColor: COLORS.primary, 
  },
  checkboxCompleted: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primary, 
  },
  checkmark: {
    color: COLORS.textMain,
    fontSize: 14,
    fontWeight: "bold",
  },
});