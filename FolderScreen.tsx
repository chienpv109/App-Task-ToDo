import React from "react";
import { SafeAreaView, StyleSheet, Text, View, TouchableOpacity } from "react-native";

export default function FolderScreen({ navigation }: any) {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Folders</Text>
      </View>
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <Text style={{ fontSize: 18, color: "#969696" }}>An nhonnnn</Text>
      </View>
      
      <View style={styles.bottomBar}>
        <TouchableOpacity style={styles.item} onPress={() => navigation.navigate("Tasks")}>
          <Text>📋</Text>
          <Text>Task</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.item}>
          <Text>📁</Text>
          <Text style={styles.activeText}>Folder</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.item}>
          <Text>📊</Text>
          <Text>Status</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.item}>
          <Text>⚙️</Text>
          <Text>Settings</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F7F8FC",
    paddingHorizontal: 20,
  },
  header: {
    marginTop: 30,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  title: {
    color: "#2C2C2C",
    fontSize: 34,
    fontWeight: "bold",
  },
  bottomBar: {
    height: 70,
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderTopWidth: 1,
    borderTopColor: "#E5E7EB",
  },
  item: {
    alignItems: "center",
  },
  activeText: {
    color: "#2563EB",
    fontWeight: "bold",
  },
});
