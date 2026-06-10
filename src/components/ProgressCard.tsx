import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { useTranslation } from "react-i18next";
import { COLORS } from "../theme/colors";

interface ProgressProps {
  completed: number;
  total: number;
}

export default function ProgressCard({ completed, total }: ProgressProps) {
  const { t } = useTranslation();
  const percent = total > 0 ? Math.round((completed / total) * 100) : 0;

  return (
    <View style={styles.card}>
      <Text style={styles.title}>{t("progress.daily_task")}</Text>
      <Text style={styles.subtitle}>{t("progress.task_completed", { completed, total })}</Text>
    
      <View style={styles.footerRow}>
        <Text style={styles.description}>{t("progress.almost_done")}</Text>
        <Text style={styles.percentage}>{percent}%</Text>
      </View>

      <View style={styles.BarBackground}>
        <View style={[styles.BarFill, { width: `${percent}%` }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.card,
    padding: 20,
    borderRadius: 25,
    marginBottom: 5,
    marginTop: 10,
  },
  title: {
    color: COLORS.textMain,
    fontSize: 15,
    fontWeight: "bold"
  },
  subtitle: {
    color: COLORS.textSub,
    fontSize: 14,
    marginTop: 5,
    marginBottom: 4
  },
  footerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 5,
  },
  description: {
    color: COLORS.textSub,
    fontSize: 14,
  },
  percentage: {
    color: COLORS.textMain,
    fontSize: 15,
    fontWeight: "bold",
  },
  BarBackground: {
    height: 10,
    backgroundColor: COLORS.grey,
    borderRadius: 10,
  },
  BarFill: {
    height: "100%",
    backgroundColor: COLORS.primary,
    borderRadius: 10
  }
});
