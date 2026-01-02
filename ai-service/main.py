import os
import random
from datetime import datetime
from typing import List, Optional

import google.generativeai as genai
from dotenv import load_dotenv
from fastapi import FastAPI
from pydantic import BaseModel

load_dotenv()  # Load variables from .env if present

app = FastAPI(title="Game AI Service")

# --- Models ---

class Node(BaseModel):
    id: int
    owner: str
    strength: float

class GameState(BaseModel):
    nodes: List[Node]
    playerTeam: str

class MatchData(BaseModel):
    matchId: str
    duration: int
    winner: str
    finalState: dict

class MatchResult(BaseModel):
    isVictory: bool
    duration: int

class CoachRequest(BaseModel):
    query: str
    recentMatches: List[MatchResult]

# --- Endpoints ---


@app.get("/")
def root():
    return {"status": "AI service running", "version": "1.1.0 (Gemini Enabled)"}

@app.post("/briefing")
def get_briefing(req: CoachRequest):
    """Generates a narrative tactical briefing based on history."""
    api_key = os.environ.get("GEMINI_API_KEY")
    
    wins = sum(1 for m in req.recentMatches if m.isVictory)
    total = len(req.recentMatches)
    win_rate = (wins / total) if total > 0 else 0
    
    if api_key:
        try:
            match_list = [f"{'Victory' if m.isVictory else 'Defeat'} ({m.duration}s)" for m in req.recentMatches]
            context = (
                f"You are a Tactical AI Advisor. Analyze these stats: {total} matches, {win_rate*100:.0f}% win rate. "
                f"Matches: {', '.join(match_list)}. "
                "Provide a 2-sentence tactical briefing for the commander. Be robotic, cold, and professional."
            )
            
            if api_key.startswith("gsk_"):
                from groq import Groq
                client = Groq(api_key=api_key)
                completion = client.chat.completions.create(
                    messages=[{"role": "user", "content": context}],
                    model="llama-3.3-70b-versatile",
                )
                return {"briefing": completion.choices[0].message.content}
            else:
                genai.configure(api_key=api_key)
                model = genai.GenerativeModel('gemini-pro')
                result = model.generate_content(context)
                return {"briefing": result.text}
        except Exception as e:
            return {"briefing": f"Tactical analysis incomplete. Error: {str(e)}"}
            
    # Fallback
    res = f"Commander, your win rate is holding at {win_rate*100:.0f}%. "
    if win_rate > 0.6:
        res += "Your recent dominant performance indicates high tactical efficiency."
    else:
        res += "Data suggests a need for revision in your early-game expansion protocols."
    
    return {"briefing": res}

@app.post("/analyze-v1")
def analyze_match_v1(state: GameState):
    # Strategy logic: find the weakest neutral or enemy node near player nodes
    player_nodes = [n for n in state.nodes if n.owner == state.playerTeam]
    other_nodes = [n for n in state.nodes if n.owner != state.playerTeam]
    
    if not player_nodes or not other_nodes:
        return {"recommendation": "Expand your influence to unclaimed nodes."}
    
    target = min(other_nodes, key=lambda n: n.strength)
    recommendation = f"Target Node {target.id} with your strongest units. It has only {target.strength} strength."
    
    return {
        "recommendation": recommendation,
        "targetId": target.id
    }

@app.post("/analyze-history")
def analyze_history(match: MatchData):
    """Analyze completed match for insights"""
    insights = []
    
    if match.duration < 60:
        insights.append("Quick victory! Aggressive strategy paid off.")
    elif match.duration > 300:
        insights.append("Long match. Consider more aggressive expansion.")
    
    insights.append(f"Winner: {match.winner}")
    insights.append("Focus on early node control for better outcomes.")
    
    return {
        "insights": insights,
        "rating": "A" if match.duration < 120 else "B"
    }

@app.post("/advisor")
def advisor(state: GameState):
    player_nodes = [n for n in state.nodes if n.owner == state.playerTeam]
    other_nodes = [n for n in state.nodes if n.owner != state.playerTeam]

    if not player_nodes:
        return {"message": "Critical Failure. You have no nodes remaining."}

    target = min(other_nodes, key=lambda n: n.strength) if other_nodes else None
    
    if target:
        return {"message": f"🤖 Tactical Analysis: Node {target.id} is vulnerable (Strength: {target.strength:.0f}). Recommend immediate offensive."}
    else:
        return {"message": "🤖 Tactical Analysis: Galaxy controlled. Consolidate positions."}

# --- Tic-Tac-Toe AI (Minimax) ---
class TTTState(BaseModel):
    board: List[str] # 9 strings: 'X', 'O', or ''
    aiPlayer: str # 'X' or 'O'

def check_winner(board):
    win_patterns = [
        [0, 1, 2], [3, 4, 5], [6, 7, 8], # Rows
        [0, 3, 6], [1, 4, 7], [2, 5, 8], # Cols
        [0, 4, 8], [2, 4, 6]             # Diagonals
    ]
    for p in win_patterns:
        if board[p[0]] and board[p[0]] == board[p[1]] == board[p[2]]:
            return board[p[0]]
    if "" not in board: return "Draw"
    return None

def minimax(board, depth, is_maximizing, ai, human):
    res = check_winner(board)
    if res == ai: return 10 - depth
    if res == human: return depth - 10
    if res == "Draw": return 0

    if is_maximizing:
        best_score = -float('inf')
        for i in range(9):
            if board[i] == "":
                board[i] = ai
                score = minimax(board, depth + 1, False, ai, human)
                board[i] = ""
                best_score = max(score, best_score)
        return best_score
    else:
        best_score = float('inf')
        for i in range(9):
            if board[i] == "":
                board[i] = human
                score = minimax(board, depth + 1, True, ai, human)
                board[i] = ""
                best_score = min(score, best_score)
        return best_score

@app.post("/ttt/move")
def ttt_move(state: TTTState):
    ai = state.aiPlayer
    human = 'O' if ai == 'X' else 'X'
    
    best_score = -float('inf')
    move = -1
    
    # Try all available moves
    for i in range(9):
        if state.board[i] == "":
            state.board[i] = ai
            score = minimax(state.board, 0, False, ai, human)
            state.board[i] = ""
            if score > best_score:
                best_score = score
                move = i
    
    return {"index": move}

# --- Sliding Puzzle AI (8-Puzzle) ---
class PuzzleState(BaseModel):
    grid: List[int] # 0-8, 0 is empty

@app.post("/puzzle/hint")
def puzzle_hint(state: PuzzleState):
    # Manhattan distance heuristic implementation
    # Find position of 0
    empty_pos = state.grid.index(0)
    target_grid = [1, 2, 3, 4, 5, 6, 7, 8, 0]
    
    if state.grid == target_grid:
        return {"message": "Puzzle is already solved!"}

    # Simplified hint: move the tile that reduces total distance most
    best_move = -1
    best_dist = 1000
    
    adj = {
        0: [1, 3], 1: [0, 2, 4], 2: [1, 5],
        3: [0, 4, 6], 4: [1, 3, 5, 7], 5: [2, 4, 8],
        6: [3, 7], 7: [4, 6, 8], 8: [5, 7]
    }
    
    for neighbor in adj[empty_pos]:
        # Swap
        new_grid = list(state.grid)
        new_grid[empty_pos], new_grid[neighbor] = new_grid[neighbor], new_grid[empty_pos]
        
        # Calculate Manhattan Distance
        dist = 0
        for idx, val in enumerate(new_grid):
            if val != 0:
                t_idx = target_grid.index(val)
                dist += abs(idx // 3 - t_idx // 3) + abs(idx % 3 - t_idx % 3)
        
        if dist < best_dist:
            best_dist = dist
            best_move = neighbor
            
    return {"message": f"AI suggests moving tile {state.grid[best_move]}", "index": best_move}

# --- AI Recommendations ---
class MatchStats(BaseModel):
    game: str
    isVictory: bool
    duration: int # seconds

class RecommendRequest(BaseModel):
    games: List[str]
    stats: List[MatchStats] = []

@app.post("/recommend")
def recommend_game(data: RecommendRequest):
    print(f"[{datetime.now()}] AI Recommendation requested. History Depth: {len(data.games)}")
    
    if not data.games and not data.stats:
        return {"recommendation": "🤖 AI ADVISOR: Neural Link Standby. Tactical core is currently awaiting telemetry from your first mission. Deploy to any sector in 'Innovations Lab' or initiate 'PvP Match' to establish a logic baseline."}

    # Analyze stats for the last mission
    briefing = ""
    if data.stats and len(data.stats) > 0:
        last = data.stats[0]
        if last.isVictory:
            briefing = f"Last mission in {last.game} was a success ({last.duration}s). Dominance confirmed."
        else:
            briefing = f"Last mission in {last.game} ended in defeat. Neural patterns suggest tactical reconsideration."
    
    last_game = "Nebula Conquest"
    if data.games:
        last_game = data.games[0]
    elif data.stats:
        last_game = data.stats[0].game
        
    total_played = len(data.games)


    
    suggestions = {
        "Tetris": "Orbital Stack protocols optimized. Consider 'Neural Fusion' (2048) to further enhance logic-gating performance.",
        "Minesweeper": "Sector cleared. 'Data Decryption' (Sudoku) is the logical next step for cryptographic dominance.",
        "Breakout": "Reflexes sharp. Try 'Cyber Wing' (Flappy Bird) to test high-frequency drone navigation.",
        "Snake": "Movement patterns stable. Deploy to 'Kinetic Relay' (Pong) for advanced trajectory calculations.",
        "WordBreach": "Lexical core decrypted. 'Cipher Guess' (Hangman) will further refine your comms interception skills.",
        "TicTacToe": "Strategic dominance achieved. Challenge the 'Logic Breach' (Puzzle) scenarios for extreme heuristic stress-testing."
    }
    
    msg = suggestions.get(last_game, f"Neural link with {last_game} established. Tactical synergy detected.")
    
    if briefing:
        msg = f"{briefing} {msg}"

    return {
        "recommendation": f"🤖 AI ADVISOR: {msg} (Intelligence Depth: {total_played})"
    }


# --- Legacy Performance Analysis ---

class PlayerProfile(BaseModel):
    history: List[MatchResult]

@app.post("/analyze/difficulty")
def analyze_difficulty(profile: PlayerProfile):
    if not profile.history:
        return {"multiplier": 1.0, "label": "Standard"}
    
    recent = profile.history[-10:] # Last 10 matches
    wins = sum(1 for m in recent if m.isVictory)
    win_rate = wins / len(recent)
    
    # Scale multiplier from 0.7 to 2.0
    multiplier = 0.7 + (win_rate * 1.3)
    
    label = "Standard"
    if multiplier < 0.9: label = "Novice"
    elif multiplier > 1.6: label = "Hyper-Aggressive"
    
    return {"multiplier": multiplier, "label": label}

class MatchAnalysisRequest(BaseModel):
    matchId: str
    winner: str
    snapshotCount: int
    finalState: str = ""

@app.post("/analyze-replay")
def analyze_replay_v2(data: MatchAnalysisRequest):
    """Deep tactical analysis of a recorded match"""
    summary = f"Operational review of encounter {data.matchId} complete. "
    
    if data.snapshotCount < 10:
        summary += f"Commander {data.winner} executed a lightning-fast destabilization protocol."
    elif data.snapshotCount > 40:
        summary += f"A prolonged war of attrition. {data.winner} superior logistics eventually collapsed the opposition."
    else:
        summary += f"Strategic parity was maintained for several cycles before {data.winner} secured the sector."

    return {
        "summary": summary,
        "highlights": [
            f"Winner identified: {data.winner}",
            f"Tactical telemetry depth: {data.snapshotCount} cycles",
            "Anomaly detection: STABLE",
            "Heuristic efficiency: 94%"
        ],
        "tactical_rating": "OMEGA" if data.winner != "Unknown" else "GAMMA"
    }

# --- Generative Lore System (Phase 32) ---
import random

class LoreRequest(BaseModel):
    seasonNumber: int
    context: str = "Sci-fi Strategy Game"

@app.post("/generate-lore")
def generate_lore(req: LoreRequest):
    """
    Generates dynamic season themes using a mock LLM structure.
    Future: Replace random choice with OpenAI/Gemini API call.
    """
    prefixes = ["Neon", "Quantum", "Cyber", "Void", "Stellar", "Omega", "Neural", "Digital", "Hyper", "Solar"]
    suffixes = ["Singularity", "Uprising", "Recon", "Warfare", "Eclipse", "Horizon", "Ascension", "Protocol", "Drift", "Era"]
    
    themes = [
        "The machines have awakened.",
        "A tear in space-time threatens the core worlds.",
        "Corporations are warring for the last resource nodes.",
        "An ancient signal has been decrypted.",
        "The biological plague has mutated."
    ]

    name = f"{random.choice(prefixes)} {random.choice(suffixes)}"
    theme = random.choice(themes)
    
    # Mock "Prophecy" or narrative text
    prophecy = f"Season {req.seasonNumber} initiates the {name}. Intelligence suggests: {theme} Commanders are advised to upgrade shielding protocols immediately."

    return {
        "name": name,
        "theme": theme,
        "prophecy": prophecy,
        "generated_by": "Mock-LLM-v1"
    }

@app.post("/strategy-coach")
def strategy_coach(req: CoachRequest):
    """
    Analyzes match history and answers user questions.
    """
    # 1. Analyze performance
    wins = sum(1 for m in req.recentMatches if m.isVictory)
    total = len(req.recentMatches)
    win_rate = (wins / total) if total > 0 else 0
    
    avg_duration = 0
    if total > 0:
        avg_duration = sum(m.duration for m in req.recentMatches) / total
        
    style = "Balanced"
    if avg_duration < 60: style = "Hyper-Aggressive"
    elif avg_duration > 300: style = "Administrative/Defensive"
    
    # 2. Enhanced Response Generation
    response = ""
    q = req.query.lower()
    
    # Fallback heuristics for specific game commands
    if "improve" in q and not os.environ.get("GEMINI_API_KEY"):
        if win_rate < 0.4:
            response = f"Simulations indicate your win rate is {win_rate*100:.1f}%. Your {style} playstyle is yielding suboptimal results. Recommend: Delay initial expansion to build larger unit stockpiles before engaging."
        else:
            response = f"Your performance is adequate ({win_rate*100:.1f}% Win Rate). To optimize further, try anticipating enemy movements by observing their reinforcement lines."
            
    elif ("analyze" in q or "last match" in q) and not os.environ.get("GEMINI_API_KEY"):
        if req.recentMatches:
            last = req.recentMatches[-1]
            res = "Victory" if last.isVictory else "Defeat"
            response = f"Your last engagement lasted {last.duration}s and resulted in {res}. "
            if last.duration < 45:
                 response += "It was a skirmish. You likely decided the outcome in the first 10 seconds."
            else:
                 response += "A protracted battle. Ensure you are maintaining node control efficiency in the late game."
        else:
            response = "No recent match data found in telemetry."
    
    # GEMINI / GROQ LLM INTEGRATION
    else:
        api_key = os.environ.get("GEMINI_API_KEY")
        if api_key:
            try:
                # Context construction
                context = f"You are the Tactical AI Advisor for a sci-fi strategy game called Nebula Conquest. \n"
                context += f"User Stats: {total} Matches, {win_rate*100:.0f}% Win Rate, Style: {style}. \n"
                if req.recentMatches:
                    last = req.recentMatches[-1]
                    context += f"Last Match: {'Victory' if last.isVictory else 'Defeat'} in {last.duration}s. \n"
                context += f"Respond to the commander's query: '{req.query}' \n"
                context += "Keep response under 3 sentences. Be robotic but helpful."

                # Check if key is Groq (starts with gsk_) or Google (starts with AIza)
                if api_key.startswith("gsk_"):
                    # GROQ IMPLEMENTATION
                    from groq import Groq
                    client = Groq(api_key=api_key)
                    chat_completion = client.chat.completions.create(
                        messages=[
                            {"role": "system", "content": context},
                            {"role": "user", "content": req.query}
                        ],
                        model="llama-3.3-70b-versatile",
                    )
                    response = chat_completion.choices[0].message.content
                else:
                    # GEMINI IMPLEMENTATION
                    genai.configure(api_key=api_key)
                    model = genai.GenerativeModel('gemini-pro')
                    llm_response = model.generate_content(context)
                    response = llm_response.text

            except Exception as e:
                response = f"⚠️ Neural Link Error: {str(e)}"
        else:
            # Legacy Fallback
            response = f"Systems nominal. I calculate a {win_rate*100:.0f}% probability of victory. (Configure GEMINI_API_KEY for full chat)"
        
    return {
        "response": response,
        "analyzed_matches": total
    }

# --- AI Commentary Bot ---
class commentaryRequest(BaseModel):
    event_type: str # 'capture', 'loss', 'victory', 'game_start'
    player: str
    target: str = ""

@app.post("/commentary")
def commentary(req: commentaryRequest):
    """
    Generates hype commentary for live game events.
    """
    lines = []
    
    if req.event_type == "capture":
        lines = [
            f"UNBELIEVABLE! {req.player} just seized control of {req.target}!",
            f"Tactical genius from {req.player}, securing {req.target}.",
            f"{req.target} has fallen! {req.player}'s expansion is unstoppable!",
            f"Alert the media! {req.player} just annexed {req.target}.",
            f"{req.player} to {req.target}: 'Look at me, I'm the captain now.'"
        ]
    elif req.event_type == "loss":
        lines = [
            f"Disaster for {req.player}! They've lost their foothold.",
            f"{req.player}'s lines are breaking! Retreat!",
            f"A critical error by {req.player} costs them dearly."
        ]
    elif req.event_type == "victory":
        lines = [
            f"GG! {req.player} has dominated the galaxy!",
            f"History will remember this day. {req.player} reigns supreme!",
            f"Total system collapse for the opposition. {req.player} wins!"
        ]
    elif req.event_type == "game_start":
        lines = [
            f"The gates are open! {req.player} enters the fray.",
            f"Systems online. {req.player} is plotting their first move.",
            f"The struggle for the nebula begins. Good luck, {req.player}."
        ]
        
    import random
    msg = random.choice(lines) if lines else f"Event: {req.event_type} by {req.player}"
    
    return {"message": f"🎙️ {msg}"}

# --- AI Bot Logic ---
class BotRequest(BaseModel):
    nodes: List[Node]
    botTeam: str
    difficulty: float

@app.post("/bot/tactical-move")
def bot_tactical_move(req: BotRequest):
    """
    Asks LLM for the best move based on game state.
    """
    # 1. Heuristic Fallback (Fast)
    my_nodes = [n for n in req.nodes if n.owner == req.botTeam]
    if not my_nodes:
        return {"move": None, "reason": "No nodes owned"}

    # 2. LLM Strategy (Groq/Gemini)
    api_key = os.environ.get("GEMINI_API_KEY")
    move_json = None
    
    if api_key:
        try:
            # Construct simple text representation
            targets = [n for n in req.nodes if n.owner != req.botTeam]
            my_status = ", ".join([f"N{n.id}(Str:{n.strength:.0f})" for n in my_nodes])
            enemy_status = ", ".join([f"N{n.id}({n.owner}, Str:{n.strength:.0f})" for n in targets])
            
            prompt = (
                f"You are playing a strategy game. You are {req.botTeam}.\n"
                f"Your Nodes: {my_status}\n"
                f"Enemy Nodes: {enemy_status}\n"
                f"Rules: Attack weaker enemies. Reinforce if threatened.\n"
                f"Output ONLY valid JSON: {{ \"sourceId\": int, \"targetId\": int, \"type\": \"Standard\"| \"Interceptor\"| \"Bomber\" }}"
            )
            
            # Call LLM
            response_text = ""
            if api_key.startswith("gsk_"):
                from groq import Groq
                client = Groq(api_key=api_key)
                completion = client.chat.completions.create(
                    messages=[{"role": "user", "content": prompt}],
                    model="llama-3.3-70b-versatile",
                    response_format={"type": "json_object"}
                )
                response_text = completion.choices[0].message.content
            else:
                genai.configure(api_key=api_key)
                model = genai.GenerativeModel('gemini-pro')
                result = model.generate_content(prompt)
                response_text = result.text.strip()
                # Extract JSON if wrapped in markdown
                if "```json" in response_text:
                    response_text = response_text.split("```json")[1].split("```")[0]

            import json
            move_json = json.loads(response_text)
            
        except Exception as e:
            print(f"Bot LLM Failed: {e}")

    # 3. Return Logic
    if move_json:
        return move_json

    # 4. Fallback if LLM failed
    source = max(my_nodes, key=lambda n: n.strength)
    targets = [n for n in req.nodes if n.owner != req.botTeam]
    if targets:
        target = min(targets, key=lambda n: n.strength)
        return {"sourceId": source.id, "targetId": target.id, "type": "Bomber"}
    
    return {"move": None}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
