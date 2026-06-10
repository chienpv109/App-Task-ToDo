import {useMemo, useState, useEffect} from "react";
import { SafeAreaView, View, Text, StyleSheet, TouchableOpacity, TextInput, Platform, Switch, Alert } from "react-native";
import { useNavigation, NavigationProp, useRoute, RouteProp, StackActions } from "@react-navigation/native";
import { useTranslation } from "react-i18next";
import DateTimePicker from "@react-native-community/datetimepicker";
import { Ionicons } from '@expo/vector-icons';
import { loadTasks, saveTasks } from "../data/tasks";

const parseDateString = (dateStr?: string) => {
  if (!dateStr) return new Date();
  const parts = dateStr.split(' ');
  if (parts.length === 2) {
    const day = parseInt(parts[0], 10);
    const monthStr = parts[1];
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const month = months.findIndex(m => m.toLowerCase() === monthStr.toLowerCase());
    if (month !== -1 && !isNaN(day)) {
      const d = new Date();
      d.setFullYear(new Date().getFullYear(), month, day);
      return d;
    }
  }
  return new Date();
};

const parseTimeString = (timeStr?: string) => {
  if (!timeStr) return new Date();
  const [time, modifier] = timeStr.split(' ');
  if (!time || !modifier) return new Date();
  let [hours, minutes] = time.split(':');
  let hrs = parseInt(hours, 10);
  if (hrs === 12) {
    hrs = modifier === 'AM' ? 0 : 12;
  } else if (modifier === 'PM') {
    hrs += 12;
  }
  const d = new Date();
  d.setHours(hrs, parseInt(minutes || "0", 10), 0, 0);
  return d;
};

export default function AddTaskScreen() {
  const navigation = useNavigation<NavigationProp<any>>();
  const route = useRoute<RouteProp<any>>();
  const { t } = useTranslation();
  const editingTask = route.params?.task;

  const [add, setAdd] = useState(editingTask?.title || "");
  const [description, setDescription] = useState(editingTask?.description || "");
  const [priority, setPriority] = useState<"High" | "Medium" | "Low">(editingTask?.priority || "Medium");
  const [selectedDate, setSelectedDate] = useState(parseDateString(editingTask?.date));
  const [startTime, setStartTime] = useState(parseTimeString(editingTask?.startTime));
  const [endTime, setEndTime] = useState(parseTimeString(editingTask?.endTime));
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [timePickerMode, setTimePickerMode] = useState<"start" | "end">("start");
  const [isEnabled, setIsEndabled] = useState(editingTask ? editingTask.alert !== false : true);

  const handleAddTask = async () => {
    if (!add.trim()) {
      Alert.alert(t("addTask.error"), t("addTask.enter_title"));
      return;
    }

    const newTask = {
      id: editingTask ? editingTask.id : Math.random(),
      title: add,
      date: selectedDate.toLocaleDateString("en-GB", { day: 'numeric', month: 'short' }),
      stripColor: priority === "High" ? "#FFB09C" : priority === "Medium" ? "#BDE6D0" : "#F2A7E1",
      completed: editingTask ? editingTask.completed : false,
      description: description,
      startTime: startTime.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }),
      endTime: endTime.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }),
      priority: priority,
      alert: isEnabled,
    };

    const existingTasks = await loadTasks();
    let updatedTasks;
    if (editingTask) {
      updatedTasks = existingTasks.map(t => t.id === editingTask.id ? newTask : t);
    } else {
      updatedTasks = [...existingTasks, newTask];
    }
    await saveTasks(updatedTasks);

    Alert.alert(t("addTask.success"), editingTask ? t("addTask.task_updated") : t("addTask.task_added"), [
      { text: "OK", onPress: () => navigation.reset({ index: 0, routes: [{ name: "Home" }] }) }
    ]);
  };

  const handleDeleteTask = () => {
    Alert.alert("Delete Task", "Are you sure you want to delete this task?", [
      { text: "Cancel", style: "cancel" },
      { text: t("addTask.delete"), style: "destructive", onPress: async () => {
          const existingTasks = await loadTasks();
          const updatedTasks = existingTasks.filter(t => t.id !== editingTask.id);
          await saveTasks(updatedTasks);
          navigation.reset({ index: 0, routes: [{ name: "Home" }] });
      }}
    ]);
  };
  const onTimeChange = (event: any, selectedTime?: Date) => {
    if (Platform.OS === 'android') {
      setShowTimePicker(false);
    }
    if (selectedTime) {
      if (timePickerMode === "start") {
        setStartTime(selectedTime);
      } else {
        setEndTime(selectedTime);
      }
    }
  };

  const openTimePicker = (mode: "start" | "end") => {
    setTimePickerMode(mode);
    setShowTimePicker(true);
  };
  const weekDays = useMemo(() => {
    const days = [];
    const today = new Date();
    for (let i = 0; i < 7; i++) {
      const nextDate = new Date(today);
      nextDate.setDate(today.getDate() + i);
      const dayStr = nextDate.toLocaleDateString("en-US", { weekday: 'short' }); 
      const dateNumStr = nextDate.getDate().toString().padStart(2, '0');
      days.push({
        fullDate: nextDate,
        day: dayStr,
        date: dateNumStr,
      });
    }
    return days;
  }, []);

  const headerText = `${weekDays[0].fullDate.toLocaleDateString("en-US", { day: '2-digit', month: 'short' })} - ${weekDays[6].fullDate.toLocaleDateString("en-US", { day: '2-digit', month: 'short' })}`;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.dispatch(StackActions.popToTop())}>
          <Text style={styles.back}>←</Text>
        </TouchableOpacity>
        <Text style={styles.title}>{editingTask ? t("addTask.update_title") : t("addTask.create_title")}</Text>
      </View>
      <View style={styles.calendarHeader}>
        <Text style={styles.monthText}>{headerText}</Text>
      </View>

      <View style={styles.weekContainer}>
        {weekDays.map((item, index) => {
          const isSelected = item.fullDate.toDateString() === selectedDate.toDateString();
          return (
            <TouchableOpacity 
              key={index} 
              style={[styles.dayBox, isSelected && styles.dayBoxSelected]}
              onPress={() => setSelectedDate(item.fullDate)}
            >
              <Text style={[styles.dayText, isSelected && styles.dayTextSelected]}>{item.day}</Text>
              <Text style={[styles.dateNumberText, isSelected && styles.dateNumberTextSelected]}>{item.date}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
      <View style={styles.scheduleHeader}>
        <Text style={styles.scheduleTitle}>{t("addTask.schedule")}</Text>
      </View>
      <View style={styles.Inputcontainer}>
            <TextInput
              style={styles.input}
              placeholder={t("addTask.placeholder")}
              placeholderTextColor="#969696"
              value={add}
              onChangeText={setAdd}
            />
      </View>
      <View style={styles.Descontainer}>
        <TextInput
          style={styles.descriptionInput}
          placeholder={t("addTask.description")}
          placeholderTextColor="#969696"
          value={description}
          onChangeText={setDescription}
          multiline={true}
          textAlignVertical="top"
        />
      </View>
      <View style={styles.timeRow}>
        <View style={styles.timeColumn}>
          <Text style={styles.timeLabel}>{t("addTask.start_time")}</Text>
          <TouchableOpacity style={styles.timeInputBox} onPress={() => openTimePicker("start")}>
            <Ionicons name="time-outline" size={20} color="#D8A1D8" />
            <Text style={styles.timeText}>
              {startTime.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}
            </Text>
          </TouchableOpacity>
        </View>
        <View style={styles.timeColumn}>
          <Text style={styles.timeLabel}>{t("addTask.end_time")}</Text>
          <TouchableOpacity style={styles.timeInputBox} onPress={() => openTimePicker("end")}>
            <Ionicons name="time-outline" size={20} color="#D8A1D8" />
            <Text style={styles.timeText}>
              {endTime.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {showTimePicker && (
        <DateTimePicker
          value={timePickerMode === "start" ? startTime : endTime}
          mode="time"
          is24Hour={false}
          display="default"
          onChange={onTimeChange}
        />
      )}
      <View style={styles.levelContainer}>
        <Text style={styles.priHeader}>{t("addTask.priority")}</Text>
        <View style={styles.priorityRow}>
          {(["High", "Medium", "Low"] as const).map(p => {
            const isSelected = priority === p;
            let bgColor = "#1C1C1E";
            if (isSelected) {
              if (p === "High") bgColor = "#FFB09C";
              else if (p === "Medium") bgColor = "#BDE6D0";
              else if (p === "Low") bgColor = "#F2A7E1";
            }
            return (
              <TouchableOpacity 
                key={p} 
                style={[
                  styles.levelBox, 
                  { backgroundColor: bgColor },
                  isSelected && { borderColor: bgColor }
                ]}
                onPress={() => setPriority(p)}
              >
                <Text style={[
                  styles.levelText, 
                  isSelected && { color: "#000000" }
                ]}>
                  {t(`addTask.${p.toLowerCase()}`)}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
      <View style={styles.alertContainer}>
        <Text style={styles.alertTitle}>{t("addTask.get_alert")}</Text>
        <Switch trackColor={{false:"#5D5D5D",true:"#D8A1D8"}}
        thumbColor={isEnabled ? "#f4ececff" : "#f4ececff"}
        ios_backgroundColor="#5D5D5D"
        value={isEnabled}
        onValueChange={setIsEndabled}
        />
      </View>
      <View style={styles.actionButtonsRow}>
        <TouchableOpacity style={[styles.AddButton, !editingTask ? { width: "100%" } : styles.flexButton]} onPress={handleAddTask}>
          <Text style={styles.AddButtonText}>{editingTask ? t("addTask.update") : t("addTask.save")}</Text>
        </TouchableOpacity>
        
        {editingTask && (
          <TouchableOpacity style={[styles.DeleteButton, styles.flexButton]} onPress={handleDeleteTask}>
            <Text style={styles.DeleteButtonText}>{t("addTask.delete")}</Text>
          </TouchableOpacity>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000000",
    paddingHorizontal: 20,
  },
  header:{
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 20,
  },
  back: {
    color: "white",
    fontSize: 25,
    fontWeight: "bold",
    marginTop: 50,
    alignItems: "center",
  },
  title: {
    color: "white",
    fontSize: 25,
    fontWeight: "bold",
    marginTop: 50,
    alignItems: "center",
    marginRight:80,
  },
  calendarHeader: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 30,
    marginBottom: 20,
  },
  monthText: {
    color: "#D8A1D8",
    fontSize: 16,
    fontWeight: "600",
  },
  weekContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 30,
  },
  dayBox: {
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderRadius: 12,
  },
  dayBoxSelected: {
    backgroundColor: "#1A1A1A",
    borderWidth: 1,
    borderColor: "#D8A1D8",
  },
  dayText: {
    color: "#A0A0A0",
    fontSize: 14,
    marginBottom: 5,
  },
  dayTextSelected: {
    color: "#D8A1D8",
    fontWeight: "bold",
  },
  dateNumberText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
  },
  dateNumberTextSelected: {
    color: "#D8A1D8",
  },
  scheduleHeader: {
    marginTop: 40,
    flexDirection: "row",
    alignItems: "center", 

  },
  scheduleTitle:{
    fontSize: 20,
    fontWeight: "bold",
    color: "white",
    marginRight: 150,
  },
  Inputcontainer:{
    marginTop: 20,
    backgroundColor: "#1C1C1E",
    borderRadius: 15,
    padding: 5,
    
    flexDirection: "row",
    alignItems: "center", 
  },
  input: {
    flex: 1, 
    fontSize: 16,
    color: "#FFFFFF",
  },
  Descontainer:{
    marginTop: 15,
    backgroundColor: "#1C1C1E",
    borderRadius: 12,
    padding: 15,
    height: 120,
  },
  descriptionInput:{
    flex: 1, 
    fontSize: 16,
    color: "#FFFFFF",
  },
  timeRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 20,
    gap: 15,
  },
  timeColumn: {
    flex: 1,
  },
  timeLabel: {
    color: "#A0A0A0",
    fontSize: 14,
    marginBottom: 8,
  },
  timeInputBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#1C1C1E",
    paddingVertical: 15,
    paddingHorizontal: 11,
    borderRadius: 12,
  },
  timeText: {
    color: "#FFFFFF",
    fontSize: 16,
    marginLeft: 10,
    fontWeight: "500",
  },
  priHeader:{
    fontSize: 20,
    fontWeight: "bold",
    color: "white",
    marginBottom: 15,
  },
  levelContainer: {
    marginTop: 20,
  },
  priorityRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 15,
  },
  levelBox: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderRadius: 12,
    backgroundColor: "#1C1C1E",
    borderWidth: 1,
    borderColor: "transparent",
  },
  levelBoxSelected: {
    backgroundColor: "#1A1A1A",
    borderColor: "#D8A1D8",
  },
  levelText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
  },
  levelTextSelected: {
    color: "#D8A1D8",
  },
  alertContainer:{
    marginTop: 20,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center", 

  },
  alertTitle:{
    fontSize: 20,
    fontWeight: "bold",
    color: "white",
  },
  actionButtonsRow: {
    flexDirection: "row",
    gap: 15,
    marginTop: 20,
  },
  flexButton: {
    flex: 1,
  },
  AddButton: {
    backgroundColor: "#BA83DE",
    borderRadius: 12,
    padding: 15,
  },
  AddButtonText: {
    fontSize: 20,
    fontWeight: "bold",
    color: "white",
    textAlign: "center",
  },
  DeleteButton: {
    backgroundColor: "#FF453A",
    borderRadius: 12,
    padding: 15,
  },
  DeleteButtonText: {
    fontSize: 20,
    fontWeight: "bold",
    color: "white",
    textAlign: "center",
  },
});