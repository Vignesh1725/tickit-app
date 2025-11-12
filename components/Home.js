import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, Pressable, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import uuid from 'react-native-uuid';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';

const STORAGE_KEY = 'CLists';

const Home = () => {
    const navigation = useNavigation();
    const [hoveredItem, setHoveredItem] = useState(null);
    const [cLists, setCLists] = useState([]);

    useEffect(() => {
        const load = async () => {
            try {
                const raw = await AsyncStorage.getItem(STORAGE_KEY);
                if (raw) {
                    setCLists(JSON.parse(raw));
                }
            } catch (e) {
                Alert.alert(`Error in load! ${e}`);
            }
        }
        load();
    }, []);

    const persist = async (newList) => {
        try {
            setCLists(newList);
            await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(newList));
        } catch (e) {
            Alert.alert(`Error in persist! ${e}`);
        }
    }

    const alreadyExist = (name = '') => {
        const trimmed = name.trim().toLowerCase();
        if (!trimmed) return false;
        return cLists.some(item => (item.cname || '').toLowerCase() === trimmed);
    }

    const createCList = (name) => {
        const trimmed = (name || '').trim();
        if (!trimmed) {
            Alert.alert("Please enter a name!");
            return;
        }
        if (alreadyExist(trimmed)) {
            Alert.alert("List already exist!");
            return;
        }
        const newItem = { id: String(uuid.v4()), cname: trimmed, done: false };
        const newList = [...cLists, newItem];
        persist(newList);
    }

    const toggleCList = (id) => {
        const newList = cLists.map(item => item.id === id ? { ...item, done: !item.done } : item)
        persist(newList);
    }

    const deleteCList = (item) => {
        Alert.alert('Delete', 'Are you sure?', [
            { text: 'Cancel', style: 'cancel' },
            {
                text: 'Delete', style: 'destructive', onPress: async () => {
                    await AsyncStorage.removeItem(item.cname);
                    const newList = cLists.filter(items => items.id !== item.id);
                    persist(newList);
                }
            }
        ])

    }


    return (
        <SafeAreaView style={styles.safeArea}>
            <View style={styles.container}>
                <View style={styles.navBar}>
                    <Text style={styles.logoText}>CheckLists</Text>
                    <Pressable
                        onPress={() => navigation.navigate('AddNew', { label: "CheckList", addFunction: createCList, })}
                        hitSlop={8}
                    >
                        <MaterialIcons name="add" size={23} color="#F9FF55" />
                    </Pressable>
                </View>

                <FlatList
                    data={cLists}
                    keyExtractor={(item) => item.id}
                    renderItem={({ item }) => (

                        <Pressable
                            onPressIn={() => setHoveredItem(item.id)}
                            onPressOut={() => setHoveredItem(null)}
                            onPress={() => navigation.navigate('Tasks', { cname: item.cname })}
                            style={[
                                styles.listItems,
                                hoveredItem === item.id && styles.listItemPressed,
                            ]}
                        >
                            <Pressable
                                onPress={() => toggleCList(item.id)}
                            >
                                <MaterialIcons name={item.done ? "check-box" : "check-box-outline-blank"} size={25} color={'#F9FF55'} />
                            </Pressable>
                            <Text
                                style={[styles.listText, item.done && { textDecorationLine: 'line-through', color: '#ccc' }]}
                            >
                                {item.cname}
                            </Text>

                            <Pressable
                                onPress={() => deleteCList(item)}
                            >
                                <MaterialIcons name="delete" size={23} color="#FF3333" />
                            </Pressable>
                        </Pressable>
                    )}
                    contentContainerStyle={{ flexGrow: 1 }}
                    ListEmptyComponent={
                        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                            <Text style={{ color: '#fff' }}>No checklists yet. Tap + to add one.</Text>
                        </View>
                    }
                />
            </View>
        </SafeAreaView >
    );
};

const styles = StyleSheet.create({
    safeArea: { flex: 1, backgroundColor: '#1C1E3A' },
    container: { flex: 1 },
    navBar: {
        flexDirection: 'row',
        paddingVertical: 20,
        paddingHorizontal: 18,
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: '#292B4B',
        elevation: 12,
    },
    logoText: {
        color: '#F9FF55', fontSize: 26, fontWeight: '900', letterSpacing: 1.5
    },
    listItems: {
        flexDirection: 'row',
        backgroundColor: '#353860',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 22,
        marginVertical: 10,
        marginHorizontal: 15,
        borderWidth: 2,
        borderColor: '#F9FF55',
        borderRadius: 10,
        elevation: 8,
    },
    listText: { fontSize: 19, color: '#FFFFFF', flex: 1, paddingLeft: 10, fontWeight: '700' },
    listItemPressed: { backgroundColor: '#F9FF55', borderColor: '#1C1E3A' },
});

export default Home;
