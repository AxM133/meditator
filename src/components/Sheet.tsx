import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

import { useTheme } from "@/theme/useTheme";

interface SheetProps {
  open: boolean;
  title?: string;
  onClose: () => void;
  children: React.ReactNode;
}

export const Sheet = ({ open, title, onClose, children }: SheetProps) => {
  const { tokens } = useTheme();
  const { height } = useWindowDimensions();
  const progress = useSharedValue(0);
  const [visible, setVisible] = useState(open);

  useEffect(() => {
    if (open) {
      setVisible(true);
    }
    progress.value = withTiming(open ? 1 : 0, {
      duration: open ? 320 : 200,
      easing: Easing.out(Easing.cubic),
    });
    if (!open) {
      const timeout = setTimeout(() => {
        setVisible(false);
      }, 220);
      return () => clearTimeout(timeout);
    }
    return () => undefined;
  }, [open, progress]);

  const containerStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateY: (1 - progress.value) * height,
      },
    ],
    opacity: progress.value,
  }));

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onClose}>
      <View style={styles.modalRoot}>
        <Pressable
          style={[StyleSheet.absoluteFill, { backgroundColor: "rgba(0,0,0,0.35)" }]}
          onPress={onClose}
        />
        <Animated.View
          style={[
            styles.sheet,
            containerStyle,
            {
              backgroundColor: tokens.surfaceElevated,
              borderColor: tokens.outline,
            },
          ]}
        >
          <View style={styles.header}>
            <Text
              style={[
                styles.title,
                {
                  color: tokens.primaryText,
                },
              ]}
            >
              {title}
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close"
              onPress={onClose}
            >
              <Ionicons name="close" size={24} color={tokens.secondaryText} />
            </Pressable>
          </View>
          <View style={styles.body}>{children}</View>
        </Animated.View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalRoot: {
    flex: 1,
    justifyContent: "flex-end",
  },
  sheet: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: "hidden",
    paddingBottom: 24,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 24,
    paddingVertical: 18,
  },
  title: {
    fontSize: 18,
    fontWeight: "600",
  },
  body: {
    paddingHorizontal: 24,
    gap: 16,
  },
});
