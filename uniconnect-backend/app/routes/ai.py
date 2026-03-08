"""
AI Tools API Routes
Provides NLP-based analysis for resumes, interviews, and skill gaps
"""

from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
import re
from collections import Counter

ai_bp = Blueprint('ai', __name__, url_prefix='/api/ai')

# ==================== RESUME ANALYZER ====================

# Common tech keywords for scoring
TECH_KEYWORDS = {
    'programming': ['python', 'javascript', 'java', 'c++', 'c#', 'ruby', 'go', 'rust', 'typescript', 'php', 'swift', 'kotlin'],
    'frameworks': ['react', 'angular', 'vue', 'django', 'flask', 'spring', 'node', 'express', 'laravel', 'rails', 'nextjs'],
    'databases': ['sql', 'mysql', 'postgresql', 'mongodb', 'redis', 'elasticsearch', 'firebase', 'dynamodb'],
    'cloud': ['aws', 'azure', 'gcp', 'docker', 'kubernetes', 'terraform', 'jenkins', 'ci/cd'],
    'skills': ['machine learning', 'deep learning', 'data science', 'api', 'rest', 'graphql', 'microservices', 'agile', 'scrum'],
    'soft_skills': ['leadership', 'communication', 'teamwork', 'problem-solving', 'analytical', 'management']
}

# Action verbs that indicate achievements
ACTION_VERBS = [
    'achieved', 'improved', 'developed', 'created', 'designed', 'implemented', 'managed', 'led',
    'increased', 'decreased', 'reduced', 'optimized', 'launched', 'built', 'established', 'delivered',
    'coordinated', 'streamlined', 'automated', 'spearheaded', 'pioneered', 'transformed', 'scaled'
]

# ATS-friendly sections
ATS_SECTIONS = ['experience', 'education', 'skills', 'projects', 'certifications', 'summary', 'objective']


@ai_bp.route('/analyze-resume', methods=['POST'])
def analyze_resume():
    """Analyze resume text using NLP techniques"""
    data = request.get_json()
    resume_text = data.get('resumeText', '').lower()
    
    if not resume_text or len(resume_text) < 50:
        return jsonify({'error': 'Resume text is too short for analysis'}), 400
    
    # 1. Extract keywords
    found_keywords = []
    for category, keywords in TECH_KEYWORDS.items():
        for keyword in keywords:
            if keyword in resume_text:
                found_keywords.append(keyword)
    
    # 2. Check for action verbs
    action_verb_count = sum(1 for verb in ACTION_VERBS if verb in resume_text)
    
    # 3. Check for quantifiable achievements (numbers with context)
    numbers = re.findall(r'\d+[%+]|\$\d+[kmb]?|\d+\s*(?:users|customers|projects|team|years|months)', resume_text)
    has_quantifiables = len(numbers) > 0
    
    # 4. ATS section detection
    detected_sections = [section for section in ATS_SECTIONS if section in resume_text]
    
    # 5. Calculate scores
    keyword_score = min(len(found_keywords) * 5, 40)  # Max 40 points
    action_score = min(action_verb_count * 3, 20)  # Max 20 points
    quant_score = 15 if has_quantifiables else 0  # 15 points for numbers
    section_score = min(len(detected_sections) * 5, 25)  # Max 25 points
    
    total_score = keyword_score + action_score + quant_score + section_score
    
    # ATS score based on section detection and keyword density
    ats_score = min(int((len(detected_sections) / len(ATS_SECTIONS)) * 50 + len(found_keywords) * 2), 100)
    
    # Generate strengths
    strengths = []
    if len(found_keywords) >= 5:
        strengths.append("Strong technical skills coverage")
    if action_verb_count >= 5:
        strengths.append("Good use of action verbs")
    if has_quantifiables:
        strengths.append("Includes quantifiable achievements")
    if len(detected_sections) >= 4:
        strengths.append("Well-structured with clear sections")
    if 'github' in resume_text or 'linkedin' in resume_text:
        strengths.append("Includes professional links")
    
    if not strengths:
        strengths.append("Resume submitted for analysis")
    
    # Generate improvements
    improvements = []
    if len(found_keywords) < 5:
        improvements.append("Add more industry-relevant keywords")
    if action_verb_count < 3:
        improvements.append("Use more action verbs (achieved, developed, led)")
    if not has_quantifiables:
        improvements.append("Add quantifiable achievements (%, $, numbers)")
    if len(detected_sections) < 4:
        improvements.append("Add standard sections (Skills, Experience, Education)")
    if 'summary' not in resume_text and 'objective' not in resume_text:
        improvements.append("Add a professional summary at the top")
    
    if not improvements:
        improvements.append("Consider tailoring for specific job descriptions")
    
    return jsonify({
        'score': min(total_score, 100),
        'atsScore': ats_score,
        'strengths': strengths[:4],
        'improvements': improvements[:4],
        'keywords': list(set(found_keywords))[:10],
        'sections_detected': detected_sections,
        'metrics': {
            'keywordCount': len(found_keywords),
            'actionVerbCount': action_verb_count,
            'hasQuantifiables': has_quantifiables,
            'sectionCount': len(detected_sections)
        }
    }), 200


# ==================== INTERVIEW FEEDBACK ====================

# STAR method components
STAR_INDICATORS = {
    'situation': ['when', 'while', 'during', 'at my', 'in my role', 'situation', 'challenge', 'problem'],
    'task': ['responsible for', 'needed to', 'had to', 'goal was', 'objective', 'tasked with', 'assignment'],
    'action': ['i did', 'i created', 'i developed', 'i led', 'i implemented', 'i decided', 'i took', 'steps i'],
    'result': ['resulted in', 'outcome', 'achieved', 'improved by', 'increased', 'reduced', 'saved', 'led to']
}

@ai_bp.route('/interview-feedback', methods=['POST'])
def interview_feedback():
    """Analyze interview answer using STAR method and patterns"""
    data = request.get_json()
    answer = data.get('answer', '').lower()
    question_type = data.get('questionType', 'behavioral')  # behavioral, technical, hr
    
    if not answer or len(answer) < 20:
        return jsonify({'error': 'Answer is too short for analysis'}), 400
    
    score = 50  # Base score
    strengths = []
    tips = []
    
    if question_type == 'behavioral':
        # Check STAR method components
        star_scores = {}
        for component, indicators in STAR_INDICATORS.items():
            found = any(indicator in answer for indicator in indicators)
            star_scores[component] = found
            if found:
                score += 10
        
        if star_scores['situation']:
            strengths.append("Good context setting")
        else:
            tips.append("Start with the situation/context")
            
        if star_scores['action']:
            strengths.append("Clear action description")
        else:
            tips.append("Describe specific actions you took")
            
        if star_scores['result']:
            strengths.append("Includes outcome/result")
        else:
            tips.append("End with measurable results")
        
        # Check for specificity
        if re.search(r'\d+', answer):
            score += 5
            strengths.append("Uses specific numbers/metrics")
        else:
            tips.append("Add specific metrics or percentages")
            
    elif question_type == 'technical':
        # Check for technical depth
        tech_terms = sum(1 for cat in TECH_KEYWORDS.values() for kw in cat if kw in answer)
        if tech_terms >= 3:
            score += 15
            strengths.append("Good technical depth")
        else:
            tips.append("Include more technical terminology")
        
        # Check for structured explanation
        if any(word in answer for word in ['first', 'then', 'finally', 'step', 'because']):
            score += 10
            strengths.append("Well-structured explanation")
        else:
            tips.append("Structure your answer step-by-step")
            
        # Check for trade-offs discussion
        if any(word in answer for word in ['trade-off', 'however', 'alternatively', 'but', 'consideration']):
            score += 5
            strengths.append("Discusses trade-offs")
        else:
            tips.append("Mention trade-offs or alternatives")
            
    else:  # HR questions
        # Check for brevity with substance
        word_count = len(answer.split())
        if 50 <= word_count <= 200:
            score += 10
            strengths.append("Good answer length")
        elif word_count < 50:
            tips.append("Elaborate more on your points")
        else:
            tips.append("Be more concise")
        
        # Check for positive framing
        positive_words = ['opportunity', 'growth', 'learn', 'passionate', 'excited', 'motivated', 'goal']
        if any(word in answer for word in positive_words):
            score += 10
            strengths.append("Positive and enthusiastic tone")
        else:
            tips.append("Show enthusiasm and motivation")
        
        # Check for company/role alignment
        if any(word in answer for word in ['company', 'team', 'role', 'position', 'organization']):
            score += 5
            strengths.append("Shows role awareness")
        else:
            tips.append("Connect your answer to the role/company")
    
    # Ensure we have at least some feedback
    if not strengths:
        strengths.append("Answer provided for evaluation")
    if not tips:
        tips.append("Practice delivering with confidence")
    
    return jsonify({
        'score': min(score, 100),
        'strengths': strengths[:3],
        'tips': tips[:3],
        'questionType': question_type,
        'wordCount': len(answer.split())
    }), 200


# ==================== SKILL GAP ANALYSIS ====================

# Job role skill requirements
JOB_REQUIREMENTS = {
    'software_engineer': {
        'required': ['javascript', 'python', 'sql', 'git', 'api', 'data structures', 'algorithms'],
        'preferred': ['react', 'node', 'docker', 'aws', 'system design', 'testing'],
        'salary_range': '$80,000 - $150,000'
    },
    'data_scientist': {
        'required': ['python', 'sql', 'machine learning', 'statistics', 'pandas', 'data analysis'],
        'preferred': ['tensorflow', 'pytorch', 'spark', 'tableau', 'deep learning', 'nlp'],
        'salary_range': '$90,000 - $160,000'
    },
    'product_manager': {
        'required': ['agile', 'scrum', 'roadmap', 'analytics', 'communication', 'stakeholder'],
        'preferred': ['sql', 'jira', 'figma', 'a/b testing', 'okr', 'user research'],
        'salary_range': '$100,000 - $180,000'
    },
    'devops_engineer': {
        'required': ['docker', 'kubernetes', 'ci/cd', 'linux', 'aws', 'terraform'],
        'preferred': ['python', 'jenkins', 'monitoring', 'security', 'ansible', 'helm'],
        'salary_range': '$90,000 - $160,000'
    }
}

@ai_bp.route('/skill-gap', methods=['POST'])
def skill_gap():
    """Analyze skill gaps for a target role"""
    data = request.get_json()
    user_skills = [s.lower().strip() for s in data.get('skills', [])]
    target_role = data.get('targetRole', 'software_engineer').lower().replace(' ', '_')
    
    if target_role not in JOB_REQUIREMENTS:
        target_role = 'software_engineer'
    
    requirements = JOB_REQUIREMENTS[target_role]
    
    # Calculate matches
    required_skills = requirements['required']
    preferred_skills = requirements['preferred']
    
    matched_required = []
    missing_required = []
    matched_preferred = []
    missing_preferred = []
    
    for skill in required_skills:
        # Fuzzy match - check if skill is contained in any user skill
        if any(skill in user_skill or user_skill in skill for user_skill in user_skills):
            matched_required.append(skill)
        else:
            missing_required.append(skill)
    
    for skill in preferred_skills:
        if any(skill in user_skill or user_skill in skill for user_skill in user_skills):
            matched_preferred.append(skill)
        else:
            missing_preferred.append(skill)
    
    # Calculate score
    required_score = (len(matched_required) / len(required_skills)) * 70 if required_skills else 0
    preferred_score = (len(matched_preferred) / len(preferred_skills)) * 30 if preferred_skills else 0
    total_score = int(required_score + preferred_score)
    
    # Generate recommendations
    recommendations = []
    for skill in missing_required[:3]:
        recommendations.append({
            'skill': skill.title(),
            'priority': 'High',
            'resource': f'https://www.google.com/search?q=learn+{skill.replace(" ", "+")}+tutorial'
        })
    for skill in missing_preferred[:2]:
        recommendations.append({
            'skill': skill.title(),
            'priority': 'Medium',
            'resource': f'https://www.google.com/search?q=learn+{skill.replace(" ", "+")}+course'
        })
    
    return jsonify({
        'targetRole': target_role.replace('_', ' ').title(),
        'readinessScore': total_score,
        'salaryRange': requirements['salary_range'],
        'matchedSkills': {
            'required': matched_required,
            'preferred': matched_preferred
        },
        'missingSkills': {
            'required': missing_required,
            'preferred': missing_preferred
        },
        'recommendations': recommendations,
        'summary': f"You match {len(matched_required)}/{len(required_skills)} required skills and {len(matched_preferred)}/{len(preferred_skills)} preferred skills."
    }), 200

# ==================== PDF CHAT (GEMINI 2.0 FLASH INTEGRATED) ====================

import google.generativeai as genai

# Configure Gemini with API key
GEMINI_API_KEY = "AIzaSyDwQj5kkffZv3rBrBETb8afAu2e-9EJmII"
genai.configure(api_key=GEMINI_API_KEY)

@ai_bp.route('/chat-pdf', methods=['POST'])
@jwt_required()
def chat_pdf():
    """
    Chat with PDF Document using Gemini 2.0 Flash.
    Sends the question along with document context to the real Gemini API.
    """
    data = request.get_json()
    question = data.get('question', '')
    filename = data.get('filename', '')
    
    if not question:
        return jsonify({'error': 'Question required'}), 400
    
    try:
        # Initialize Gemini 2.0 Flash model
        model = genai.GenerativeModel('gemini-2.0-flash')
        
        # Create a context-aware prompt
        prompt = f"""You are an AI teaching assistant helping students understand course materials.
        
The student is viewing a document called: "{filename}"

Student's Question: {question}

Please provide a helpful, educational response. If you don't have specific information about this document, provide general educational guidance related to the topic suggested by the filename. Keep responses concise but informative (2-4 sentences)."""

        # Generate response from Gemini
        response = model.generate_content(prompt)
        
        return jsonify({
            'answer': response.text,
            'model': 'gemini-2.0-flash'
        }), 200
        
    except Exception as e:
        # Fallback response if API fails
        return jsonify({
            'answer': f"I apologize, but I'm having trouble connecting to the AI service right now. Error: {str(e)}",
            'model': 'fallback',
            'error': str(e)
        }), 200


# ==================== RESUME GENERATOR (GEMINI) ====================

@ai_bp.route('/generate-resume', methods=['POST'])
@jwt_required()
def generate_resume():
    """Generate enhanced resume content using Gemini AI"""
    data = request.get_json()
    
    try:
        model = genai.GenerativeModel('gemini-2.0-flash')
        
        # Build prompt from resume data
        prompt = f"""You are an expert resume writer. Based on the following information, provide:
1. An enhanced professional summary (2-3 sentences)
2. Enhanced bullet points for each experience
3. 3 suggestions for improvement

User Info:
Name: {data.get('name', 'N/A')}
Summary: {data.get('summary', 'N/A')}
Skills: {data.get('skills', 'N/A')}
Experience: {data.get('experience', [])}
Education: {data.get('education', [])}

Respond in JSON format:
{{"summary": "...", "enhancedExperience": [{{"title": "...", "bullets": ["..."]}}], "suggestions": ["..."]}}"""

        response = model.generate_content(prompt)
        
        # Try to parse JSON from response
        import json
        try:
            # Extract JSON from response
            text = response.text
            # Find JSON in response
            start = text.find('{')
            end = text.rfind('}') + 1
            if start != -1 and end > start:
                result = json.loads(text[start:end])
            else:
                result = {
                    'summary': response.text[:500],
                    'suggestions': ['Add more quantifiable achievements', 'Use action verbs', 'Tailor to job description']
                }
        except:
            result = {
                'summary': data.get('summary', '') + ' with proven track record of delivering results.',
                'suggestions': ['Add metrics to achievements', 'Use strong action verbs', 'Keep to 1-2 pages']
            }
        
        return jsonify({'resume': result}), 200
        
    except Exception as e:
        return jsonify({
            'resume': {
                'summary': f"Results-driven professional with experience in {data.get('skills', 'various domains')}.",
                'suggestions': ['Add quantifiable achievements', 'Use action verbs', 'Tailor for each application'],
                'error': str(e)
            }
        }), 200


# ==================== INTERVIEW SIMULATION (GEMINI) ====================

@ai_bp.route('/interview-question', methods=['POST'])
@jwt_required()
def interview_question():
    """Generate interview questions and feedback using Gemini AI"""
    data = request.get_json()
    role = data.get('role', 'Software Engineer')
    company = data.get('company', '')
    interview_type = data.get('type', 'behavioral')
    difficulty = data.get('difficulty', 'medium')
    action = data.get('action', 'start')
    previous_answer = data.get('previousAnswer', '')
    question_count = data.get('questionCount', 0)
    
    try:
        model = genai.GenerativeModel('gemini-2.0-flash')
        
        if action == 'start':
            prompt = f"""You are an interviewer conducting a {difficulty} {interview_type} interview for a {role} position{' at ' + company if company else ''}.

Generate an opening question for the interview. Be professional and welcoming.

Just provide the question, no additional text."""

        else:
            prompt = f"""You are an interviewer conducting a {difficulty} {interview_type} interview for a {role} position.

Previous answer from candidate: "{previous_answer}"

Question number: {question_count + 1}

Provide:
1. Brief feedback on their answer (1-2 sentences)
2. A follow-up question

Format your response as:
FEEDBACK: [your feedback]
QUESTION: [your next question]"""

        response = model.generate_content(prompt)
        text = response.text
        
        if action == 'start':
            return jsonify({'question': text.strip()}), 200
        else:
            # Parse feedback and question
            feedback = ''
            question = ''
            
            if 'FEEDBACK:' in text:
                parts = text.split('QUESTION:')
                if len(parts) >= 2:
                    feedback = parts[0].replace('FEEDBACK:', '').strip()
                    question = parts[1].strip()
                else:
                    question = text
            else:
                question = text
            
            return jsonify({
                'feedback': feedback or 'Good answer!',
                'question': question or 'Tell me more about your experience.'
            }), 200
            
    except Exception as e:
        # Fallback questions
        fallback_questions = {
            'behavioral': [
                "Tell me about a time you overcame a significant challenge at work.",
                "Describe a situation where you had to work with a difficult team member.",
                "Share an example of when you took initiative on a project."
            ],
            'technical': [
                "Explain the difference between REST and GraphQL APIs.",
                "How would you design a scalable notification system?",
                "What's your approach to debugging a production issue?"
            ],
            'case': [
                "How would you improve user engagement for our product?",
                "Estimate the market size for electric vehicles in your country.",
                "How would you prioritize features for a new mobile app?"
            ]
        }
        
        questions = fallback_questions.get(interview_type, fallback_questions['behavioral'])
        import random
        
        return jsonify({
            'question': random.choice(questions),
            'feedback': 'That was a thoughtful response.' if action != 'start' else None,
            'fallback': True
        }), 200

