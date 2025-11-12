import { Pressable, TextInput, View, StyleSheet, Keyboard, Text, Alert } from "react-native"
import { useNavigation, useRoute } from '@react-navigation/native';
import { useState } from "react";

const AddNew = () => {
    const navigation = useNavigation();
    const route = useRoute();
    const label = route.params?.label ?? 'Item';
    const onAdd = route.params?.addFunction;
    const [input, setInput] = useState('');

    const handleSubmit = () => {
        const trimmed = (input || '').trim();
        if (!trimmed) {
            Alert.alert("Please enter a name");
            return;
        }

        if (onAdd && typeof onAdd == 'function') {
            onAdd(trimmed);
        } else {
            Alert.alert("Erro", 'addFunction not provided!');
        }
        setInput('');
        Keyboard.dismiss();
        navigation.goBack();
    }

    return (
        <View style={styles.container}>
            <View style={styles.wrapper}>
                <Text style={styles.title}>Add New {label}</Text>

                <TextInput
                    style={styles.input}
                    placeholder="Enter the name"
                    placeholderTextColor="#aaa"
                    value={input}
                    onChangeText={(t) => setInput(t)}
                />

                <Pressable style={styles.btn} onPress={handleSubmit}>
                    <Text style={styles.btnText}>Add</Text>
                </Pressable>
            </View>
        </View>
    );
}


const styles = StyleSheet.create({
    container: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#292b4bff',
    },
    wrapper: {
        backgroundColor: '#1C1E3A',
        padding: 20,
        alignItems: 'center',
        justifyContent: 'center',
        width: '80%',
        height: '40%',
        borderRadius: 20,
        borderWidth: 1,
        borderColor: '#545782ff',
        shadowColor: '#000',
        shadowOffset: { width: 10, height: 10 },
        elevation: 10,

    },
    title: { color: '#fff', fontSize: 22, marginBottom: 50, alignSelf: 'center' },
    input: {
        backgroundColor: '#353860',
        color: '#fff',
        borderRadius: 8,
        width: '80%',
        padding: 12,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: '#444',
    },
    btn: {
        backgroundColor: '#F9FF55',
        paddingVertical: 12,
        paddingHorizontal: 20,
        borderRadius: 8,
        alignItems: 'center',
    },
    btnText: { fontWeight: '700' },
});

export default AddNew;