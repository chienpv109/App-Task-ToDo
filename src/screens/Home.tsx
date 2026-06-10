import React, { useState, useCallback } from "react";
import { SafeAreaView, StyleSheet, Text, View, Image, TouchableOpacity, ScrollView, FlatList, Alert } from "react-native";
import { useNavigation, NavigationProp, useFocusEffect } from "@react-navigation/native";
import { useTranslation } from "react-i18next";
import { changeLanguage } from "../i18n/i18n";
import SearchBar from "../components/SearchBar";
import ProgressCard from "../components/ProgressCard";
import TaskItem from "../components/TaskItem";

import { loadTasks, saveTasks, Task } from "../data/tasks";

export default function MyTasksScreen() {
  const navigation = useNavigation<NavigationProp<any>>();
  const { t, i18n } = useTranslation();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [searchQuery, setSearchQuery] = useState("");

  useFocusEffect(
    useCallback(() => {
      const fetchTasks = async () => {
        const loadedTasks = await loadTasks();
        setTasks(loadedTasks);
      };
      fetchTasks();
    }, [])
  );

  const todayDateStr = new Date().toLocaleDateString("en-GB", { day: 'numeric', month: 'short' });
  const tomorrowDate = new Date();
  tomorrowDate.setDate(tomorrowDate.getDate() + 1);
  const tomorrowDateStr = tomorrowDate.toLocaleDateString("en-GB", { day: 'numeric', month: 'short' });

  const todaysTasks = tasks.filter(t => t.date === todayDateStr);
  const tomorrowsTasks = tasks.filter(t => t.date === tomorrowDateStr);

  const filteredTodaysTasks = todaysTasks.filter(t => t.title.toLowerCase().includes(searchQuery.toLowerCase()));
  const filteredTomorrowsTasks = tomorrowsTasks.filter(t => t.title.toLowerCase().includes(searchQuery.toLowerCase()));

  const recentTodaysTasks = searchQuery ? filteredTodaysTasks.reverse() : [...todaysTasks].reverse().slice(0, 3);
  const recentTomorrowsTasks = searchQuery ? filteredTomorrowsTasks.reverse() : [...tomorrowsTasks].reverse().slice(0, 3);

  const completedCount = todaysTasks.filter(t => t.completed).length;

  const toggleTask = async (id: number) => {
    const updatedTasks = tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t);
    setTasks(updatedTasks);
    await saveTasks(updatedTasks);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>
          {t("home.greeting")}
        </Text>
        
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <TouchableOpacity 
            style={styles.langButton}
            onPress={() => changeLanguage(i18n.language === "en" ? "vi" : "en")}
          >
            <Text style={styles.langText}>{i18n.language === "en" ? "VN" : "EN"}</Text>
          </TouchableOpacity>
          <View style={styles.avatarContainer}>
            <Image 
              source={require('../../assets/avatar-con-gian-cute.jpg')}
              style={styles.avatar} 
            />
          </View>
        </View>
        
      </View>
      
      <SearchBar value={searchQuery} onChangeText={setSearchQuery} />
      
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>{t("home.progress")}</Text>
        <TouchableOpacity onPress={() => navigation.navigate("AllTasks", { title: t("home.all_tasks") })}>
          <Text style={styles.seeAll}>{t("home.see_all")}</Text>
        </TouchableOpacity>
      </View>
      
      <ProgressCard completed={completedCount} total={todaysTasks.length} />
<ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>{t("home.todays_task")}</Text>
        <TouchableOpacity onPress={() => navigation.navigate("AllTasks", { title: t("home.todays_task"), dateStr: todayDateStr })}>
          <Text style={styles.seeAll}>{t("home.see_all")}</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={recentTodaysTasks}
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
        style={{ maxHeight: 265 }}
        nestedScrollEnabled={true}
        showsVerticalScrollIndicator={false}
      />

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>{t("home.tomorrow_task")}</Text>
        <TouchableOpacity onPress={() => navigation.navigate("AllTasks", { title: t("home.tomorrow_task"), dateStr: tomorrowDateStr })}>
          <Text style={styles.seeAll}>{t("home.see_all")}</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={recentTomorrowsTasks}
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
        style={{ maxHeight: 265 }}
        nestedScrollEnabled={true}
        showsVerticalScrollIndicator={false}
      />
      </ScrollView>

      <TouchableOpacity 
        style={styles.fab} 
        onPress={() => navigation.navigate("AddTask")}
      >
        <Text style={styles.fabIcon}>+</Text>
      </TouchableOpacity>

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
    marginTop: 40,
    flexDirection: "row",
    alignItems: "center", 
    justifyContent: "space-between", 
  },
  langButton: {
    marginRight: 15,
    backgroundColor: "#1C1C1E",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
  },
  langText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "bold",
  },
  title: {
    color: "white",
    fontSize: 26, 
    fontWeight: "bold",
    flex: 1, 
    marginRight: 20, 
    lineHeight: 34, 
  },
  avatarContainer: {
    position: "relative",
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 10,
  },
  sectionTitle: {
    color: "white",
    fontSize: 20,
    fontWeight: "bold",
  },
  seeAll: {
    color: "#9C67F9", 
    fontSize: 14,
    fontWeight: "bold",
  },
  fab: {
    position: "absolute",
    right: 20,
    bottom: 30,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "#D8A1D8", 
    justifyContent: "center",
    alignItems: "center",
    elevation: 5, 
    shadowColor: "#000", 
    shadowOpacity: 0.3,
  },
  fabIcon: {
    fontSize: 32,
    color: "#000",
    fontWeight: "300",
    marginTop: -2, 
  },
});
