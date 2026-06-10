import React, { useState, useCallback } from "react";
import { SafeAreaView, View, Text, StyleSheet, SectionList, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import DateTimePicker from "@react-native-community/datetimepicker";
import { useNavigation, useRoute, RouteProp, NavigationProp, useFocusEffect, StackActions } from "@react-navigation/native";
import { useTranslation } from "react-i18next";
import TaskItem from "../components/TaskItem";
import { loadTasks, saveTasks, Task } from "../data/tasks";

export default function AllTasksScreen() {
  const navigation = useNavigation<NavigationProp<any>>();
  const route = useRoute<RouteProp<any>>();
  const { t } = useTranslation();
  const title = route.params?.title || t("home.all_tasks");
  const dateStr = route.params?.dateStr;

  const [tasks, setTasks] = useState<Task[]>([]);
  const [selectedDateStr, setSelectedDateStr] = useState<string | undefined>(dateStr);
  const [showDatePicker, setShowDatePicker] = useState(false);

  useFocusEffect(
    useCallback(() => {
      const fetchTasks = async () => {
        const loadedTasks = await loadTasks();
        setTasks(loadedTasks);
      };
      fetchTasks();
    }, [])
  );

  const filteredTasks = selectedDateStr ? tasks.filter(t => t.date === selectedDateStr).reverse() : [...tasks].reverse();

  const sections = React.useMemo(() => {
    const grouped = filteredTasks.reduce((acc, task) => {
      if (!acc[task.date]) {
        acc[task.date] = [];
      }
      acc[task.date].push(task);
      return acc;
    }, {} as Record<string, Task[]>);

    return Object.keys(grouped).map(date => ({
      title: date,
      data: grouped[date]
    }));
  }, [filteredTasks]);

  const toggleTask = async (id: number) => {
    const updatedTasks = tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t);
    setTasks(updatedTasks);
    await saveTasks(updatedTasks);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity onPress={() => navigation.dispatch(StackActions.popToTop())}>
            <Text style={styles.back}>←</Text>
          </TouchableOpacity>
          <Text style={styles.title}>{title}</Text>
        </View>
        
        <View style={styles.headerRight}>
          {selectedDateStr && (
            <TouchableOpacity onPress={() => setSelectedDateStr(undefined)} style={styles.clearFilterBtn}>
              <Text style={styles.clearFilterText}>x</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity onPress={() => setShowDatePicker(true)}>
            <Ionicons name="calendar-outline" size={24} color="#FFFFFF" style={styles.calendarIcon} />
          </TouchableOpacity>
        </View>
      </View>

      {showDatePicker && (
        <DateTimePicker
          value={new Date()}
          mode="date"
          display="default"
          onChange={(event, selectedDate) => {
            setShowDatePicker(false);
            if (selectedDate) {
              const formattedDate = selectedDate.toLocaleDateString("en-GB", { day: 'numeric', month: 'short' });
              setSelectedDateStr(formattedDate);
            }
          }}
        />
      )}

      <SectionList
        sections={sections}
        keyExtractor={item => item.id.toString()}
        renderItem={({ item: task }) => (
          <TaskItem 
            title={task.title} 
            date={task.date} 
            stripColor={task.stripColor} 
            completed={task.completed} 
            onToggle={() => toggleTask(task.id)} 
            onPressTask={() => navigation.navigate("AddTask", { task })}
          />
        )}
        renderSectionHeader={({ section: { title } }) => (
          <Text style={styles.sectionTitle}>{title}</Text>
        )}
        contentContainerStyle={{ paddingBottom: 50 }}
        showsVerticalScrollIndicator={false}
        stickySectionHeadersEnabled={true}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000000",
    paddingHorizontal: 20,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 50,
    marginBottom: 20,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
  },
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
  },
  calendarIcon: {
    marginLeft: 15,
  },
  clearFilterBtn: {
    backgroundColor: "#333",
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  clearFilterText: {
    color: "#FFF",
    fontWeight: "bold",
    fontSize: 12,
  },
  back: {
    color: "#FFFFFF",
    fontSize: 24,
    marginRight: 15,
  },
  title: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "bold",
  },
  sectionTitle: {
    color: "#D8A1D8",
    fontSize: 18,
    fontWeight: "bold",
    marginTop: 20,
    marginBottom: 15,
  },
});
