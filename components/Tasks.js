import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, Pressable, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import uuid from 'react-native-uuid';
import { useNavigation, useRoute } from '@react-navigation/native';

const Tasks = () => {
    const navigation = useNavigation();
    const route = useRoute();
    const cname = route.params?.cname || 'Empty';
    const [tLists, setTLists] = useState([]);

    useEffect(() => {
        const load = async () => {
            try {
                const raw = await AsyncStorage.getItem(cname);
                if (raw) {
                    setTLists(JSON.parse(raw));
                }
            } catch (e) {
                Alert.alert(`Error in load! ${e}`);
            }
        }
        load();
    }, []);

    const persist = async (newList) => {
        try {
            setTLists(newList);
            await AsyncStorage.setItem(cname, JSON.stringify(newList));
        } catch (e) {
            Alert.alert(`Error in persist! ${e}`);
        }
    }

    const alreadyExist = (name = '') => {
        const trimmed = name.trim().toLowerCase();
        if (!trimmed) return false;
        return tLists.some(item => (item.tname || '').toLowerCase() === trimmed);
    }

    const createTask = (name) => {
        const trimmed = (name || '').trim();
        if (!trimmed) {
            Alert.alert("Please enter a name!");
            return;
        }
        if (alreadyExist(trimmed)) {
            Alert.alert("Task already exist!");
            return;
        }
        const newItem = { id: String(uuid.v4()), tname: trimmed, done: false };
        const newList = [...tLists, newItem];
        persist(newList);
    }

    const toggleTask = (id) => {
        const newList = tLists.map(item => item.id === id ? { ...item, done: !item.done } : item)
        persist(newList);
    }

    const deleteTask = (id) => {
        Alert.alert('Delete', 'Are you sure?', [
            { text: 'Cancel', style: 'cancel' },
            {
                text: 'Delete', style: 'destructive', onPress: () => {
                    const newList = tLists.filter(item => item.id !== id);
                    persist(newList);
                }
            }
        ])

    }

    return (
        <SafeAreaView style={styles.safeArea}>
            <View style={styles.container}>
                <View style={styles.navBar}>
                    <Text style={styles.logoText}>{cname} - Tasks</Text>
                    <Pressable
                        onPress={() => navigation.navigate('AddNew', { label: "task", addFunction: createTask })}
                        hitSlop={8}
                    >
                        <MaterialIcons name="add" size={23} color="#F9FF55" />
                    </Pressable>
                </View>

                <FlatList
                    data={tLists}
                    keyExtractor={(item) => item.id.toString()}
                    renderItem={({ item }) => (
                        <View style={styles.listItems}>
                            <Pressable onPress={() => toggleTask(item.id)}>
                                <MaterialIcons
                                    name={item.done ? 'check-box' : 'check-box-outline-blank'}
                                    size={23}
                                    color={item.done ? '#F9FF55' : '#aaa'}
                                />
                            </Pressable>

                            <Text
                                style={[
                                    styles.listText,
                                    item.done && { textDecorationLine: 'line-through', color: '#ccc' },
                                ]}
                            >
                                {item.tname}
                            </Text>

                            <Pressable onPress={() => deleteTask(item.id)}>
                                <MaterialIcons name="delete" size={23} color="#FF3333" />
                            </Pressable>
                        </View>
                    )}
                    contentContainerStyle={{ flexGrow: 1 }}
                    ListEmptyComponent={
                        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
                            <Text style={{ color: '#fff' }}>No tasks yet. Tap + to add one.</Text>
                        </View>
                    }
                />
            </View>
        </SafeAreaView>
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
    logoText: { color: '#F9FF55', fontSize: 26, fontWeight: '900', letterSpacing: 1.5 },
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
});

export default Tasks;
