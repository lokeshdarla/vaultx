import { Image, StyleSheet, View, useColorScheme } from "react-native";

import { ParallaxScrollView } from "@/components/ParallaxScrollView";
import { ThemedButton } from "@/components/ThemedButton";
import { ThemedText } from "@/components/ThemedText";
import { chain, client } from "@/constants/thirdweb";
import { useEffect, useState } from "react";
import { createAuth } from "thirdweb/auth";
import { baseSepolia, ethereum } from "thirdweb/chains";
import {
	ConnectEmbed,
	useActiveAccount
} from "thirdweb/react";
import { shortenAddress } from "thirdweb/utils";
import { createWallet } from "thirdweb/wallets";
import {
	getUserEmail,
	hasStoredPasskey,
	inAppWallet,
} from "thirdweb/wallets/in-app";

const wallets = [
	inAppWallet({
		auth: {
			options: [
				"google",
				"email",
				"phone",
				"passkey",
			],
			passkeyDomain: "thirdweb.com",
		},
		smartAccount: {
			chain: baseSepolia,
			sponsorGas: true,
		},
	}),
	createWallet("io.metamask"),
];

const thirdwebAuth = createAuth({
	domain: "localhost:3000",
	client,
});

// fake login state, this should be returned from the backend
let isLoggedIn = false;

export default function LoginScreen() {
	const account = useActiveAccount();
	const theme = useColorScheme();
	return (
		<ParallaxScrollView
			headerBackgroundColor={{ light: "#A1CEDC", dark: "#1D3D47" }}
			headerImage={
				<Image
					source={require("@/assets/images/title.png")}
					style={styles.reactLogo}
				/>
			}
		>
			<View style={{ height: 16 }} />
			<ConnectEmbed
				client={client}
				theme={theme || "dark"}
				chain={ethereum}
				wallets={wallets}
				auth={{
					async doLogin(params) {
						// fake delay
						await new Promise((resolve) => setTimeout(resolve, 2000));
						const verifiedPayload = await thirdwebAuth.verifyPayload(params);
						isLoggedIn = verifiedPayload.valid;
					},
					async doLogout() {
						isLoggedIn = false;
					},
					async getLoginPayload(params) {
						return thirdwebAuth.generatePayload(params);
					},
					async isLoggedIn(address) {
						return isLoggedIn;
					},
				}}
			/>
			{account && (
				<ThemedText type="subtext">
					ConnectEmbed does not render when connected, use the `onConnect` prop
					to navigate to a new screen instead.
				</ThemedText>
			)}
			<View style={{ height: 16 }} />
		</ParallaxScrollView>
	);
}

const styles = StyleSheet.create({
	titleContainer: {
		flexDirection: "row",
		alignItems: "center",
		gap: 8,
	},
	stepContainer: {
		gap: 8,
		marginBottom: 8,
	},
	reactLogo: {
		height: "100%",
		width: "100%",
		bottom: 0,
		left: 0,
		position: "absolute",
	},
	rowContainer: {
		flexDirection: "row",
		flexWrap: "wrap",
		gap: 24,
		justifyContent: "space-evenly",
	},
	tableContainer: {
		width: "100%",
	},
	tableRow: {
		flexDirection: "row",
		justifyContent: "space-between",
		marginBottom: 4,
	},
	leftColumn: {
		flex: 1,
		textAlign: "left",
	},
	rightColumn: {
		flex: 1,
		textAlign: "right",
	},
});
