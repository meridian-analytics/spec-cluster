import "./App.css";
import FileUpload from "./assets/components/fileupload";
import { Provider } from "./assets/contexts/File";
import Table from "./assets/components/Table";
import ModalDisplay from "./assets/components/ModalDisplay";
import React from "react";

function App() {
	return (
		<div>
			<Provider>
				<FileUpload />
				<ModalDisplay />
				<Table />
			</Provider>
		</div>
	);
}

export default App;
