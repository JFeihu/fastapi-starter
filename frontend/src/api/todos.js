import client from "./client.js";

// 列表：查询参数必须放config.params
export function listTodos(params){
    return client.get('/todos', {params})
}

// 删除
export function deleteTodo(id) {
    return client.delete(`/todos/${id}`)
}

// 新建：第二参数是请求体（body）
export function createTodo(data) {
    return client.post('/todos', data)
}

// 编辑：路径参数
export function updateTodo(id, data) {
    return client.patch(`/todos/${id}`, data)
}

// 状态：完成率
export function getStats() {
    return client.get('/todos/stats')
}