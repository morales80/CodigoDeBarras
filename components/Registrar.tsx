import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Pressable,
  TouchableOpacity,
  Alert,
} from "react-native";
import React, { useState, useEffect } from "react";
import { CameraView, useCameraPermissions } from "expo-camera";
import DateTimePicker from "@react-native-community/datetimepicker";

import { ref, set } from "firebase/database";
import { db } from "../firebaseConfig";

const Registrar = ({ setShowbuttons }: any) => {
  const [nombre, setNombre] = useState("");
  const [marca, setMarca] = useState("");
  const [proveedor, setProveedor] = useState("");
  const [precioCompra, setPrecioCompra] = useState("");
  const [precioVenta, setPrecioVenta] = useState("");
  const [fechaCompra, setFechaCompra] = useState("");
  const [fechaCaducidad, setFechaCaducidad] = useState("");
  const [cantidad, setCantidad] = useState("");
  const [codigo, setCodigo] = useState("");
  const [scannerVisible, setScannerVisible] = useState(false);
  const [showDatePickerCompra, setShowDatePickerCompra] = useState(false);
  const [showDatePickerCaducidad, setShowDatePickerCaducidad] = useState(false);
  const [selectedDateCompra, setSelectedDateCompra] = useState(new Date());
  const [selectedDateCaducidad, setSelectedDateCaducidad] = useState(new Date());
  const [minCaducidadDate, setMinCaducidadDate] = useState(new Date());

  const [permission, requestPermission] = useCameraPermissions();
  useEffect(() => {
    requestPermission();
  }, []);

  const handleOpenCamera = () => {
    setScannerVisible(true);
    setShowbuttons(false);
  };

  const handleCloseCamera = () => {
    setScannerVisible(false);
    setShowbuttons(true);
  };

  const handleBarcodeScanned = ({ data }: { data: string }) => {
    setCodigo(data);
    setScannerVisible(false);
    setShowbuttons(true);
  };

  if (!permission) return <Text>Cargando permisos...</Text>;
  if (!permission.granted) {
    return (
      <View style={{ padding: 20 }}>
        <Text>No hay permiso para la cámara</Text>
        <Pressable onPress={requestPermission}>
          <Text style={{ color: "#2980b9", marginTop: 10 }}>Dar permisos</Text>
        </Pressable>
      </View>
    );
  }

  const handleDateChangeCompra = (event: any, date?: Date) => {
    setShowDatePickerCompra(false);
    if (date) {
      setSelectedDateCompra(date);
      const nextDay = new Date(date);
      nextDay.setDate(nextDay.getDate() + 1);
      setMinCaducidadDate(nextDay);
      const formattedDate = `${date.getDate().toString().padStart(2, '0')}/${(date.getMonth() + 1).toString().padStart(2, '0')}/${date.getFullYear()}`;
      setFechaCompra(formattedDate);
      setFechaCaducidad("");
    }
  };

  const handleDateChangeCaducidad = (event: any, date?: Date) => {
    setShowDatePickerCaducidad(false);
    if (date) {
      setSelectedDateCaducidad(date);
      const formattedDate = `${date.getDate().toString().padStart(2, '0')}/${(date.getMonth() + 1).toString().padStart(2, '0')}/${date.getFullYear()}`;
      setFechaCaducidad(formattedDate);
    }
  };

  const guardarProducto = async () => {
    if (!nombre || !marca || !proveedor || !precioCompra || !precioVenta || !fechaCompra || !fechaCaducidad || !codigo || !cantidad) {
      Alert.alert("Error", "Todos los campos son obligatorios.");
      return;
    }

    const compra = parseFloat(precioCompra);
    const venta = parseFloat(precioVenta);
    const stock = parseInt(cantidad);

    if (isNaN(compra) || compra <= 0 || compra.toString().includes('.')) {
      Alert.alert("Error", "Precio de compra inválido. Solo números enteros positivos.");
      return;
    }
    if (isNaN(venta) || venta <= 0 || venta.toString().includes('.')) {
      Alert.alert("Error", "Precio de venta inválido. Solo números enteros positivos.");
      return;
    }
    if (venta < compra) {
      Alert.alert("Error", "El precio de venta no puede ser menor al de compra.");
      return;
    }
    if (isNaN(stock) || stock <= 0) {
      Alert.alert("Error", "Cantidad en stock inválida. Solo números enteros positivos.");
      return;
    }

    const compraDate = new Date(selectedDateCompra);
    const caducidadDate = new Date(selectedDateCaducidad);
    if (caducidadDate <= compraDate) {
      Alert.alert("Error", "La fecha de caducidad debe ser posterior a la de compra.");
      return;
    }

    try {
      await set(ref(db, "productos/" + codigo), {
        nombre,
        marca,
        proveedor,
        precioCompra,
        precioVenta,
        fechaCompra,
        fechaCaducidad,
        codigo,
        cantidad,
        fechaCreacion: new Date(),
      });
      Alert.alert("Éxito", "Producto guardado correctamente 🎉");
      setNombre(""); setMarca(""); setProveedor(""); setPrecioCompra("");
      setPrecioVenta(""); setFechaCompra(""); setFechaCaducidad(""); setCodigo("");
      setCantidad(""); setSelectedDateCompra(new Date()); setSelectedDateCaducidad(new Date());
      setMinCaducidadDate(new Date());
    } catch (error) {
      Alert.alert("Error", "No se pudo guardar: " + error);
      console.log(error);
    }
  };

  return (
    <View style={styles.container}>
      {scannerVisible ? (
        <View style={{ flex: 1 }}>
          <CameraView
            style={{ flex: 1, width: "100%" }}
            facing="back"
            onBarcodeScanned={handleBarcodeScanned}
            barcodeScannerSettings={{ barcodeTypes: ["qr", "ean13", "ean8", "code128"] }}
          />
          <TouchableOpacity style={styles.cameraCloseButton} onPress={handleCloseCamera}>
            <Text style={styles.cameraCloseText}>CERRAR</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.content}>
          <Text style={styles.title}>Registrar Producto</Text>

          <TextInput
            value={nombre} onChangeText={setNombre} placeholder="Nombre del Producto"
            style={styles.input}
          />
          <TextInput
            value={marca} onChangeText={setMarca} placeholder="Marca"
            style={styles.input}
          />
          <TextInput
            value={proveedor} onChangeText={setProveedor} placeholder="Proveedor"
            style={styles.input}
          />
          <TextInput
            value={precioCompra} onChangeText={(t) => setPrecioCompra(t.replace(/[^0-9]/g, ''))}
            placeholder="Precio de Compra" style={styles.input} keyboardType="numeric"
          />
          <TextInput
            value={precioVenta} onChangeText={(t) => setPrecioVenta(t.replace(/[^0-9]/g, ''))}
            placeholder="Precio de Venta" style={styles.input} keyboardType="numeric"
          />
          <TouchableOpacity style={styles.input} onPress={() => setShowDatePickerCompra(true)}>
            <Text>{fechaCompra || "Fecha Compra"}</Text>
          </TouchableOpacity>
          {showDatePickerCompra && (
            <DateTimePicker value={selectedDateCompra} mode="date" display="default" onChange={handleDateChangeCompra} maximumDate={new Date()} />
          )}
          <TouchableOpacity style={styles.input} onPress={() => setShowDatePickerCaducidad(true)}>
            <Text>{fechaCaducidad || "Fecha Caducidad"}</Text>
          </TouchableOpacity>
          {showDatePickerCaducidad && (
            <DateTimePicker value={selectedDateCaducidad} mode="date" display="default" onChange={handleDateChangeCaducidad} minimumDate={minCaducidadDate} />
          )}
          <TextInput
            value={codigo} editable={false} placeholder="Código de Barras"
            style={styles.input}
          />
          <TouchableOpacity style={styles.scanButton} onPress={handleOpenCamera}>
            <Text style={styles.scanButtonText}>ESCANEAR CÓDIGO</Text>
          </TouchableOpacity>
          <TextInput
            value={cantidad} onChangeText={(t) => setCantidad(t.replace(/[^0-9]/g, ''))}
            placeholder="Cantidad en stock" style={styles.input} keyboardType="numeric"
          />
          <TouchableOpacity style={styles.saveButton} onPress={guardarProducto}>
            <Text style={styles.saveButtonText}>Guardar Producto</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f5f5f5" },
  content: { padding: 20, flex:1, justifyContent: "center" },
  title: { fontSize: 30, fontWeight: "700", marginBottom: 20, textAlign: "center", color: "#000000", paddingVertical: 15, borderRadius: 10 },
  input: { borderWidth: 1, borderColor: "#000000ff", borderRadius: 8, padding: 10, marginBottom: 15, backgroundColor: "#fff" },
  scanButton: { backgroundColor: "#cbe71aff", padding: 12, borderRadius: 8, marginBottom: 15, justifyContent: "center", alignItems: "center" },
  scanButtonText: { color: "#000000", fontWeight: "700", fontSize: 14 },
  saveButton: { backgroundColor: "#e72817ff", padding: 14, borderRadius: 10, marginTop: 10, alignItems: "center" },
  saveButtonText: { color: "#000000", fontWeight: "700", fontSize: 16 },
  cameraCloseButton: { position: "absolute", bottom: 45, left: "25%", width: "50%", backgroundColor: "#e74c3c", paddingVertical: 15, borderRadius: 20, alignItems: "center" },
  cameraCloseText: { color: "#fff", fontWeight: "700", fontSize: 16, textAlign: "center" },
});

export default Registrar;
