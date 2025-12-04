import { StatusBar } from "expo-status-bar";
import {
  Text,
  View,
  Pressable,
  StyleSheet,
} from "react-native";
import { useState } from "react";

import Registrar from "./components/Registrar";
import Buscar from "./components/Buscar";

export default function App() {
  const [showbuttons, setShowbuttons] = useState(true);
  const [active, setActive] = useState<"registrar" | "buscar">("registrar");

  return (
    <>
      {active === "registrar" ? (
        <Registrar setShowbuttons={setShowbuttons} />
      ) : (
        <Buscar setShowbuttons={setShowbuttons} />
      )}
      <StatusBar style="auto" />

      {showbuttons && (
        <View style={styles.navbar}>
          <Pressable
            onPress={() => setActive("registrar")}
            style={[
              styles.navButton,
              active === "registrar" && styles.activeButton,
            ]}
          >
            <Text
              style={[
                styles.navText,
                active === "registrar" && styles.activeText,
              ]}
            >
              Registrar
            </Text>
          </Pressable>
          <Pressable
            onPress={() => setActive("buscar")}
            style={[
              styles.navButton,
              active === "buscar" && styles.activeButton,
            ]}
          >
            <Text
              style={[
                styles.navText,
                active === "buscar" && styles.activeText,
              ]}
            >
              Buscar
            </Text>
          </Pressable>
        </View>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  navbar: {
    flexDirection: "row",
    width: "100%",
    position: "absolute",
    bottom: 0,
    paddingVertical: 10,
    backgroundColor: "#FFFFFF", 
  },

  navButton: {
    flex: 1,
    paddingVertical: 15,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFFFFF", 
    borderWidth: 2,
    borderColor: "#ffffffff", 
    marginHorizontal: 5,
    borderRadius: 8, 
  },

  activeButton: {
    backgroundColor: "#FFC300", 
  },

  navText: {
    fontWeight: "bold",
    fontSize: 18,
    color: "#060605ff", 
  },

  activeText: {
    color: "#000000", 
  },
});

