import {
  View,
  Text,
  Pressable,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  Modal,
  ScrollView,
} from "react-native";
import { useState, useEffect } from "react";
import { useCameraPermissions, CameraView } from "expo-camera";
import React from "react";

import { ref, get } from "firebase/database";
import { db } from "../firebaseConfig";

const Buscar = ({ setShowbuttons }: any) => {
  const [product, setProduct] = useState<any>(null);
  const [codigo, setCodigo] = useState("");
  const [scannerVisible, setScannerVisible] = useState(false);
  const [productExist, setProductExist] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);

  const [permission, requestPermission] = useCameraPermissions();

  useEffect(() => {
    if (!codigo) return;
    obtenerProducto();
  }, [codigo]);

  const obtenerProducto = async () => {
    try {
      const snapshot = await get(ref(db, `productos/${codigo}`));
      if (snapshot.exists()) {
        setProductExist(true);
        setProduct({ id: codigo, ...snapshot.val() });
      } else {
        setProductExist(false);
      }
    } catch (error) {
      console.log("Ocurrió un error..." + error);
    }
  };

  const handleBarcodeScanned = ({ data }: { data: string }) => {
    setCodigo(data);
    setScannerVisible(false);
    setShowbuttons(true);
  };

  const handleOpenCamera = () => {
    setScannerVisible(true);
    setShowbuttons(false);
  };

  const handleCloseCamera = () => {
    setScannerVisible(false);
    setShowbuttons(true);
  };

  if (!permission) return <Text>Cargando permisos...</Text>;
  if (!permission.granted) {
    return (
      <View>
        <Text>No hay permiso para la cámara</Text>
        <Pressable onPress={requestPermission}>
          <Text>Dar permisos</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      {scannerVisible ? (
        <View style={{ flex: 1 }}>
          <CameraView
            style={{ flex: 1, width: "100%" }}
            facing="back"
            onBarcodeScanned={handleBarcodeScanned}
            barcodeScannerSettings={{
              barcodeTypes: ["ean13", "ean8", "code128"],
            }}
          />
          <TouchableOpacity
            style={styles.cameraCloseButton}
            onPress={handleCloseCamera}
          >
            <Text style={styles.cameraCloseText}>CERRAR</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          <Text style={styles.title}>Buscar productos</Text>

          <View style={{ padding: 30 }}>
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                placeholder="Código de Barras"
                value={codigo}
                editable={false}
              />
            </View>
            <TouchableOpacity
              style={styles.scanButton}
              onPress={handleOpenCamera}
            >
              <Text style={styles.scanButtonText}>ESCANEAR CÓDIGO</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => obtenerProducto()}
              style={styles.searchButton}
            >
              <Text style={styles.searchButtonText}>Buscar</Text>
            </TouchableOpacity>

            {codigo !== "" && productExist ? (
              <TouchableOpacity
                style={styles.detailsButton}
                onPress={() => setModalVisible(true)}
              >
                <Text style={styles.detailsButtonText}>MOSTRAR DETALLES</Text>
              </TouchableOpacity>
            ) : codigo !== "" && !productExist ? (
              <Text style={styles.notFoundText}>Producto no encontrado</Text>
            ) : (
              <Text style={styles.emptyText}>Aqui se mostraran los detalles</Text>
            )}

            {product && (
              <Modal
                animationType="slide"
                transparent={true}
                visible={modalVisible}
                onRequestClose={() => setModalVisible(false)}
              >
                <View style={styles.modalOverlay}>
                  <View style={styles.modalContainer}>
                    <Text style={styles.modalTitle}>{product.nombre}</Text>
                    <ScrollView style={{ marginTop: 10 }}>
                      <Text style={styles.modalLabel}>
                        Marca: <Text style={styles.modalInfo}>{product.marca}</Text>
                      </Text>
                      <Text style={styles.modalLabel}>
                        Proveedor: <Text style={styles.modalInfo}>{product.proveedor}</Text>
                      </Text>
                      <Text style={styles.modalLabel}>
                        Precio de compra: <Text style={styles.modalInfo}>{product.precioCompra}</Text>
                      </Text>
                      <Text style={styles.modalLabel}>
                        Precio de venta: <Text style={styles.modalInfo}>{product.precioVenta}</Text>
                      </Text>
                      <Text style={styles.modalLabel}>
                        Fecha de compra: <Text style={styles.modalInfo}>{product.fechaCompra}</Text>
                      </Text>
                      <Text style={styles.modalLabel}>
                        Fecha de caducidad: <Text style={styles.modalInfo}>{product.fechaCaducidad}</Text>
                      </Text>
                      <Text style={styles.modalLabel}>
                        Cantidad en stock: <Text style={styles.modalInfo}>{product.cantidad}</Text>
                      </Text>
                      <Text style={styles.modalLabel}>
                        Código: <Text style={styles.modalInfo}>{product.codigo}</Text>
                      </Text>
                    </ScrollView>
                    <TouchableOpacity
                      style={styles.modalCloseButton}
                      onPress={() => setModalVisible(false)}
                    >
                      <Text style={styles.modalCloseText}>Cerrar</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </Modal>
            )}
          </View>
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  title: {
    fontSize: 35,
    fontWeight: "bold",
    textAlign: "center",
    paddingVertical: 150,
    color: "#000000",
  },
  inputContainer: {
    borderWidth: 2,
    borderColor: "#000000ff",
    borderRadius: 15,
    paddingHorizontal: 12,
    backgroundColor: "#fff",
    marginBottom: 10,
  },
  input: {
    fontSize: 16,
    paddingVertical: 12,
    color: "#2c3e50",
    width: "100%",
  },
  scanButton: {
    backgroundColor: "#ff0f0fff",
    paddingHorizontal: 12,
    paddingVertical: 14,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 15,
  },
  scanButtonText: {
    color: "#000000",
    fontWeight: "700",
    fontSize: 14,
    textAlign: "center",
  },
  searchButton: {
    backgroundColor: "#e5f409ff",
    paddingVertical: 14,
    color: "#000000",
    borderRadius: 15,
    marginBottom: 15,
    elevation: 4,
  },
  searchButtonText: {
    fontSize: 18,
    fontWeight: "700",
    textAlign: "center",
    color: "#000000",
  },
  detailsButton: {
    backgroundColor: "#c9271cff",
    paddingVertical: 14,
    borderRadius: 15,
    marginTop: 20,
    alignItems: "center",
  },
  detailsButtonText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#000000",
  },
  emptyText: {
    textAlign: "center",
    marginTop: 50,
    fontSize: 18,
    fontWeight: "600",
    color: "#7f8c8d",
  },
  notFoundText: {
    textAlign: "center",
    marginTop: 50,
    fontWeight: "700",
    fontSize: 18,
    color: "#c0392b",
  },
  cameraCloseButton: {
    position: "absolute",
    bottom: 45,
    left: "25%",
    width: "50%",
    backgroundColor: "#e74c3c",
    paddingVertical: 15,
    borderRadius: 20,
    alignItems: "center",
    elevation: 5,
  },
  cameraCloseText: {
    fontSize: 18,
    fontWeight: "700",
    color: "#fff",
    textAlign: "center",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContainer: {
    width: "90%",
    maxHeight: "80%",
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 20,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: "700",
    textAlign: "center",
    marginBottom: 15,
    color: "#8e44ad",
  },
  modalLabel: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 8,
    color: "#2c3e50",
  },
  modalInfo: {
    fontWeight: "400",
    color: "#34495e",
  },
  modalCloseButton: {
    marginTop: 15,
    backgroundColor: "#e74c3c",
    paddingVertical: 12,
    borderRadius: 15,
    alignItems: "center",
  },
  modalCloseText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 16,
  },
});

export default Buscar;
