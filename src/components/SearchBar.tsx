import React, { useState } from "react";
import { StyleSheet, TextInput, View, Text } from "react-native";
import { useTranslation } from "react-i18next";

interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
}

export default function SearchBar({ value, onChangeText }: SearchBarProps) {
  const { t } = useTranslation();
  return (
    <View style={styles.container}>
      <Text style={styles.icon}>🔍</Text>
      <TextInput
        style={styles.input}
        placeholder={t("search.placeholder")}
        placeholderTextColor="#969696"
        value={value}
        onChangeText={onChangeText}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#1C1C1E",
    padding: 5,
    paddingHorizontal: 10,
    borderRadius: 10,
    marginTop: 20,
    flexDirection: "row", 
    alignItems: "center", 
  },
  icon: {
    fontSize: 16,
    marginRight: 10,
  },
  input: {
    flex: 1, 
    fontSize: 16,
    color: "#FFFFFF",
  },
});
