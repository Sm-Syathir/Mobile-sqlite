import * as ImagePicker from "expo-image-picker";
import * as SQLite from "expo-sqlite";
import { Appbar, Button } from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFonts, Alyamama_400Regular, Alyamama_700Bold } from "@expo-google-fonts/alyamama";
import { Text, Image, ScrollView } from "react-native";
import { useState, useEffect } from "react";
import { View, TextInput } from "react-native";

type Product = {
  id: number;
  name: string;
  quantity: number;
  price: number;
  image: string | null;
};

export default function Store() {

  const [db, setDb] = useState<SQLite.SQLiteDatabase | null>(null);

  // STATE
  const [form, setForm] = useState(false);
  const [image, setImage] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [quantity, setQuantity] = useState("");
  const [price, setPrice] = useState("");
  const [products, setProducts] = useState<Product[]>([]);

  const [fontsLoaded] = useFonts({
    Alyamama_400Regular,
    Alyamama_700Bold,
  });


  useEffect(() => {
    initDB();
  }, []);

  const initDB = async () => {
    const database = await SQLite.openDatabaseAsync("store.db");

    await database.execAsync(`
      CREATE TABLE IF NOT EXISTS products (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT,
        quantity INTEGER,
        price INTEGER,
        image TEXT
      );
    `);

    setDb(database);
    loadProducts(database);
  };

  // LOAD PRODUCTS
  const loadProducts = async (database = db) => {
    if (!database) return;

    const result = await database.getAllAsync("SELECT * FROM products");
    setProducts(result as Product[]);
  };

  // IMAGE PICKER
  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });

    if (!result.canceled) {
      setImage(result.assets[0].uri);
    }
  };

  // ADD PRODUCT
  const addProduct = async () => {
    if (!db) return;

    if (!name || !quantity || !price) {
      alert("Isi semua data");
      return;
    }

    await db.runAsync(
      "INSERT INTO products (name, quantity, price, image) VALUES (?, ?, ?, ?)",
      [name, Number(quantity), Number(price), image]
    );

    loadProducts();

    setForm(false);
    setName("");
    setQuantity("");
    setPrice("");
    setImage(null);
  };

  if (!fontsLoaded) return null;

  return (
    <SafeAreaView>

      <Appbar style={{ backgroundColor: "#FFFDD0" }}>
        <Appbar.Content
          title="متجر صغير"
          titleStyle={{
            fontFamily: "Alyamama_700Bold",
            fontSize: 24,
            textAlign: "center",
            color: "#008000",
          }}
        />

        <Button
          mode="text"
          onPress={() => setForm(true)}
          labelStyle={{
            color: "#008000",
            fontSize: 18,
            fontFamily: "Alyamama_400Regular",
          }}
        >
          منتجات جديدة +
        </Button>
      </Appbar>

      <ScrollView>

        {/* FORM */}
        {form && (
          <View
            style={{
              padding: 20,
              margin: 20,
              borderRadius: 10,
              borderColor: "#000",
              borderWidth: 2,
            }}
          >
            <Text
              style={{
                fontSize: 28,
                fontFamily: "Alyamama_700Bold",
                textAlign: "center",
                color: "#008000",
                marginBottom: 15,
              }}
            >
              منتجات جديدة
            </Text>

            {image && (
              <Image
                source={{ uri: image }}
                style={{
                  width: 200,
                  height: 200,
                  alignSelf: "center",
                  borderRadius: 10,
                  marginBottom: 15,
                }}
              />
            )}

            <Button
              mode="contained"
              onPress={pickImage}
              style={{ backgroundColor: "#000", width: 200, alignSelf: "center" }}
              labelStyle={{
                color: "#FFFDD0",
                fontSize: 18,
                fontFamily: "Alyamama_400Regular",
              }}
            >
              اختر الصورة
            </Button>

            <TextInput
              placeholder="ناما"
              value={name}
              onChangeText={setName}
              style={{ borderBottomWidth: 1, marginBottom: 20, fontSize: 18 }}
            />

            <TextInput
              placeholder="الكمية"
              value={quantity}
              onChangeText={setQuantity}
              keyboardType="numeric"
              style={{ borderBottomWidth: 1, marginBottom: 20, fontSize: 18 }}
            />

            <TextInput
              placeholder="السعر"
              value={price}
              onChangeText={setPrice}
              keyboardType="numeric"
              style={{ borderBottomWidth: 1, marginBottom: 20, fontSize: 18 }}
            />

            <Button
              mode="contained"
              onPress={addProduct}
              style={{ backgroundColor: "#008000", width: 200, alignSelf: "center", marginBottom: 10 }}
            >
              إضافة منتجات
            </Button>

            <Button
              mode="contained"
              onPress={() => setForm(false)}
              style={{ backgroundColor: "#FF0000", width: 200, alignSelf: "center" }}
            >
              إلغاء
            </Button>
          </View>
        )}

   
        {products.map((item) => (
          <View
            key={item.id}
            style={{
              borderWidth: 1,
              margin: 10,
              padding: 10,
              borderRadius: 8,
            }}
          >
            {item.image && (
              <Image
                source={{ uri: item.image }}
                style={{ width: 120, height: 120, marginBottom: 10 }}
              />
            )}

            <Text>{item.name}</Text>
            <Text>Qty: {item.quantity}</Text>
            <Text>Price: {item.price}</Text>
          </View>
        ))}

      </ScrollView>

    </SafeAreaView>
  );
}