const Y =
    require("yjs");

const docs = {};

function getYDoc(
    roomId
) {

    if (!docs[roomId]) {

        docs[roomId] =
            new Y.Doc();
    }

    return docs[roomId];
}

module.exports = {
    getYDoc,
};