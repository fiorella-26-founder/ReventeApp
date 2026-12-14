import { StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { theme } from "../../theme/theme";

export default function VerifyCodeScreen() {
    return (
        <SafeAreaView edges={['top']} style={theme.screen}>
                  <View style={[styles.container]}>
                    <Text style={[theme.loginTitle]}>Esta es la vista de codigo de verify</Text>
                  </View>
            

        </SafeAreaView>


    );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 8
  },
  inputContainer: {
    width: '80%',
    height: 50
  },
  btnContainer: {
    marginTop: 30,
    width: '80%',
    height: 55
  },
});