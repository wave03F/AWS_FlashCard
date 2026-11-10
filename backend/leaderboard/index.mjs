// Lambda entry point (runtime: Node.js 22.x, handler: index.handler).
// The AWS SDK v3 ships with the Node.js runtime, so no node_modules are needed.
import { DynamoDBClient } from '@aws-sdk/client-dynamodb'
import {
  DeleteCommand,
  DynamoDBDocumentClient,
  GetCommand,
  PutCommand,
  ScanCommand,
} from '@aws-sdk/lib-dynamodb'
import { createHandler } from './logic.mjs'

const TABLE_NAME = process.env.TABLE_NAME ?? 'FlashcardPlayers'
/** Safety cap so a huge table can never make one request scan forever. */
const MAX_SCAN_PAGES = 10

const db = DynamoDBDocumentClient.from(new DynamoDBClient({}))

const store = {
  async get(playerId) {
    const result = await db.send(new GetCommand({ TableName: TABLE_NAME, Key: { playerId } }))
    return result.Item
  },
  async put(item) {
    await db.send(new PutCommand({ TableName: TABLE_NAME, Item: item }))
  },
  async remove(playerId) {
    await db.send(new DeleteCommand({ TableName: TABLE_NAME, Key: { playerId } }))
  },
  async scanAll() {
    const items = []
    let startKey
    for (let page = 0; page < MAX_SCAN_PAGES; page += 1) {
      const result = await db.send(
        new ScanCommand({ TableName: TABLE_NAME, ExclusiveStartKey: startKey }),
      )
      items.push(...(result.Items ?? []))
      startKey = result.LastEvaluatedKey
      if (startKey === undefined) break
    }
    return items
  },
}

export const handler = createHandler({
  store,
  originSecret: process.env.ORIGIN_SECRET || undefined,
})
